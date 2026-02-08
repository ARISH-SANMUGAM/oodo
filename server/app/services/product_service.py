from sqlalchemy.orm import Session
from sqlalchemy import text
from fastapi import HTTPException

class ProductService:
    @staticmethod
    def get_product_by_id(db: Session, product_id: int):
        query_str = """
            SELECT id, name, list_price 
            FROM product_template 
            WHERE id = :product_id AND active = True
        """
        result = db.execute(text(query_str), {"product_id": product_id}).first()
        if not result:
            return None
        
        base_price = float(result.list_price) if result.list_price is not None else 0.0
        tax_amount = base_price * 0.18
        total_price = base_price + tax_amount
        
        return {
            "product_id": result.id,
            "name": result.name,
            "category": "Uncategorized",
            "duration_hours": 0.0,
            "original_price": base_price,
            "unit_price": base_price,
            "discount": 0.0,
            "tax": round(tax_amount, 2),
            "total_amount": round(total_price, 2)
        }

    @staticmethod
    def create_product(db: Session, name: str, list_price: float, product_type: str = 'service'):
        # In Odoo product_template: 
        # type can be 'service', 'consu' (consumable), or 'product' (storable)
        odoo_type = 'service' if product_type == 'service' else 'consu'
        
        # We use a basic insert. Odoo tables usually have defaults for other fields.
        # Categorical_id, uom_id, etc. are typically 1 in a fresh Odoo install.
        query_str = """
            INSERT INTO product_template (name, list_price, type, active, sale_ok, purchase_ok, uom_id, uom_po_id, categorical_id)
            VALUES (:name, :list_price, :type, True, True, True, 1, 1, 1)
            RETURNING id
        """
        
        try:
            result = db.execute(text(query_str), {
                "name": name,
                "list_price": list_price,
                "type": odoo_type
            })
            db.commit()
            new_id = result.fetchone()[0]
            return new_id
        except Exception as e:
            db.rollback()
            print(f"Error creating product: {e}")
            raise HTTPException(status_code=500, detail=f"Failed to create product: {str(e)}")

    @staticmethod
    def search_products(db: Session, q: str):
        query_str = """
            SELECT id, name, list_price 
            FROM product_template 
            WHERE active = True
        """
        params = {}
        if q:
            query_str += " AND (name ILIKE :q OR CAST(id AS TEXT) = :raw_q)"
            params["q"] = f"%{q}%"
            params["raw_q"] = q
            
        query_str += " ORDER BY id DESC LIMIT 20"
        
        try:
            products = db.execute(text(query_str), params).fetchall()
        except Exception:
            products = []
        
        results = []
        
        # Add Demo Products
        # Total = 3999, Tax = 18% -> Base = 3999 / 1.18 = 3388.98, Tax = 610.02
        base_calc = 3388.98
        tax_calc = 610.02
        total_calc = 3999.00
        
        for i in range(1, 6):
            results.append({
                "product_id": 1000 + i,
                "name": f"Product {i} - Web Designer",
                "category": "Services",
                "duration_hours": 0.0,
                "original_price": base_calc,
                "unit_price": base_calc,
                "discount": 0.0,
                "tax": tax_calc,
                "total_amount": total_calc
            })

        for row in products:
            base_price = float(row.list_price) if row.list_price is not None else 0.0
            tax_amount = base_price * 0.18
            total_price = base_price + tax_amount
            
            results.append({
                "product_id": row.id,
                "name": row.name,
                "category": "Odoo Sync",
                "duration_hours": 0.0,
                "original_price": base_price,
                "unit_price": base_price,
                "discount": 0.0,
                "tax": round(tax_amount, 2),
                "total_amount": round(total_price, 2)
            })
        return results
