# Fixed Decimal * float TypeError in order calculation causing invoice generation failure
from fastapi import APIRouter, HTTPException, Depends, Response
from fastapi.responses import StreamingResponse
from sqlalchemy import text
from ..database import get_db_connection
from .auth import get_current_user
from datetime import datetime
import io

router = APIRouter(prefix="/api/v1/invoices", tags=["invoices"])

@router.get("/")
async def get_user_invoices(current_user: dict = Depends(get_current_user)):
    """Get all invoices for current user"""
    conn = get_db_connection()
    
    result = conn.execute(text("""
        SELECT 
            i.invoice_id,
            i.invoice_number,
            i.subtotal,
            i.tax_amount,
            i.total_amount,
            i.invoice_date,
            i.status,
            o.order_number,
            o.payment_method
        FROM invoices i
        JOIN orders o ON i.order_id = o.order_id
        WHERE i.user_id = :user_id
        ORDER BY i.invoice_date DESC
    """), {"user_id": current_user["user_id"]})
    
    invoices = [dict(row._mapping) for row in result]
    conn.close()
    
    return {"invoices": invoices}

@router.get("/{invoice_id}")
async def get_invoice_detail(invoice_id: int, current_user: dict = Depends(get_current_user)):
    """Get detailed invoice information"""
    conn = get_db_connection()
    
    # Get invoice with billing details
    invoice_result = conn.execute(text("""
        SELECT 
            i.*,
            o.order_number,
            o.payment_method,
            o.transaction_id,
            bp.full_name,
            bp.company_name,
            bp.email,
            bp.phone,
            bp.address,
            bp.city,
            bp.state,
            bp.pin_code,
            bp.country,
            bp.gstin
        FROM invoices i
        JOIN orders o ON i.order_id = o.order_id
        JOIN billing_profiles bp ON i.billing_profile_id = bp.billing_profile_id
        WHERE i.invoice_id = :invoice_id AND i.user_id = :user_id
    """), {"invoice_id": invoice_id, "user_id": current_user["user_id"]})
    
    invoice = invoice_result.fetchone()
    if not invoice:
        conn.close()
        raise HTTPException(status_code=404, detail="Invoice not found")
    
    invoice_data = dict(invoice._mapping)
    
    # Get invoice items
    items_result = conn.execute(text("""
        SELECT * FROM invoice_items WHERE invoice_id = :invoice_id
    """), {"invoice_id": invoice_id})
    
    invoice_data["items"] = [dict(row._mapping) for row in items_result]
    
    conn.close()
    return invoice_data

@router.get("/{invoice_id}/download")
async def download_invoice(invoice_id: int, current_user: dict = Depends(get_current_user)):
    """Generate and download invoice as HTML (can be converted to PDF client-side)"""
    conn = get_db_connection()
    
    # Get complete invoice data
    invoice_result = conn.execute(text("""
        SELECT 
            i.*,
            o.order_number,
            o.payment_method,
            o.transaction_id,
            o.created_at as order_date,
            bp.full_name,
            bp.company_name,
            bp.email,
            bp.phone,
            bp.address,
            bp.city,
            bp.state,
            bp.pin_code,
            bp.country,
            bp.gstin,
            u.full_name as user_name,
            u.email as user_email
        FROM invoices i
        JOIN orders o ON i.order_id = o.order_id
        JOIN billing_profiles bp ON i.billing_profile_id = bp.billing_profile_id
        JOIN users u ON i.user_id = u.user_id
        WHERE i.invoice_id = :invoice_id AND i.user_id = :user_id
    """), {"invoice_id": invoice_id, "user_id": current_user["user_id"]})
    
    invoice = invoice_result.fetchone()
    if not invoice:
        conn.close()
        raise HTTPException(status_code=404, detail="Invoice not found")
    
    invoice_data = dict(invoice._mapping)
    
    # Get invoice items
    items_result = conn.execute(text("""
        SELECT * FROM invoice_items WHERE invoice_id = :invoice_id
    """), {"invoice_id": invoice_id})
    
    items = [dict(row._mapping) for row in items_result]
    
    conn.close()
    
    # Generate HTML invoice
    html_content = generate_invoice_html(invoice_data, items)
    
    return Response(
        content=html_content,
        media_type="text/html",
        headers={
            "Content-Disposition": f"attachment; filename=invoice_{invoice_data['invoice_number']}.html"
        }
    )

def generate_invoice_html(invoice: dict, items: list) -> str:
    """Generate professional HTML invoice"""
    
    items_html = ""
    for item in items:
        items_html += f"""
        <tr>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">{item['product_name']}</td>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">{item['quantity']}</td>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">₹{float(item['unit_price']):,.2f}</td>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right; font-weight: 600;">₹{float(item['amount']):,.2f}</td>
        </tr>
        """
    
    html = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <title>Invoice {invoice['invoice_number']}</title>
        <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
            
            * {{
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }}
            
            body {{
                font-family: 'Inter', sans-serif;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                padding: 40px 20px;
            }}
            
            .invoice-container {{
                max-width: 900px;
                margin: 0 auto;
                background: white;
                border-radius: 16px;
                overflow: hidden;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            }}
            
            .invoice-header {{
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 40px;
            }}
            
            .invoice-header h1 {{
                font-size: 32px;
                font-weight: 700;
                margin-bottom: 8px;
            }}
            
            .invoice-number {{
                font-size: 18px;
                opacity: 0.9;
            }}
            
            .invoice-body {{
                padding: 40px;
            }}
            
            .info-section {{
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 40px;
                margin-bottom: 40px;
            }}
            
            .info-block h3 {{
                font-size: 14px;
                font-weight: 600;
                color: #6b7280;
                text-transform: uppercase;
                letter-spacing: 0.5px;
                margin-bottom: 12px;
            }}
            
            .info-block p {{
                color: #1f2937;
                line-height: 1.6;
                margin-bottom: 4px;
            }}
            
            .info-block strong {{
                font-weight: 600;
            }}
            
            table {{
                width: 100%;
                border-collapse: collapse;
                margin: 30px 0;
            }}
            
            thead {{
                background: #f9fafb;
            }}
            
            th {{
                padding: 12px;
                text-align: left;
                font-size: 12px;
                font-weight: 600;
                color: #6b7280;
                text-transform: uppercase;
                letter-spacing: 0.5px;
                border-bottom: 2px solid #e5e7eb;
            }}
            
            th:nth-child(2), th:nth-child(3), th:nth-child(4) {{
                text-align: right;
            }}
            
            td {{
                color: #1f2937;
            }}
            
            .totals {{
                margin-top: 30px;
                padding-top: 20px;
                border-top: 2px solid #e5e7eb;
            }}
            
            .total-row {{
                display: flex;
                justify-content: space-between;
                padding: 8px 0;
                font-size: 14px;
            }}
            
            .total-row.subtotal {{
                color: #6b7280;
            }}
            
            .total-row.tax {{
                color: #6b7280;
            }}
            
            .total-row.grand-total {{
                font-size: 20px;
                font-weight: 700;
                color: #667eea;
                padding-top: 16px;
                border-top: 2px solid #e5e7eb;
                margin-top: 8px;
            }}
            
            .footer {{
                margin-top: 50px;
                padding-top: 30px;
                border-top: 1px solid #e5e7eb;
                text-align: center;
                color: #6b7280;
                font-size: 13px;
            }}
            
            .badge {{
                display: inline-block;
                padding: 6px 12px;
                background: #10b981;
                color: white;
                border-radius: 6px;
                font-size: 12px;
                font-weight: 600;
                text-transform: uppercase;
            }}
            
            @media print {{
                body {{
                    background: white;
                    padding: 0;
                }}
                
                .invoice-container {{
                    box-shadow: none;
                }}
            }}
        </style>
    </head>
    <body>
        <div class="invoice-container">
            <div class="invoice-header">
                <h1>FavLearn</h1>
                <p class="invoice-number">Invoice #{invoice['invoice_number']}</p>
            </div>
            
            <div class="invoice-body">
                <div class="info-section">
                    <div class="info-block">
                        <h3>Billed To</h3>
                        <p><strong>{invoice['full_name']}</strong></p>
                        {f"<p>{invoice['company_name']}</p>" if invoice.get('company_name') else ""}
                        <p>{invoice['address']}</p>
                        <p>{invoice['city']}, {invoice['state']} - {invoice['pin_code']}</p>
                        <p>{invoice['country']}</p>
                        <p style="margin-top: 12px;">
                            <strong>Email:</strong> {invoice['email']}<br>
                            <strong>Phone:</strong> {invoice['phone']}
                        </p>
                        {f"<p style='margin-top: 8px;'><strong>GSTIN:</strong> {invoice['gstin']}</p>" if invoice.get('gstin') else ""}
                    </div>
                    
                    <div class="info-block" style="text-align: right;">
                        <h3>Invoice Details</h3>
                        <p><strong>Invoice Date:</strong> {invoice['invoice_date'].strftime('%d %B, %Y')}</p>
                        <p><strong>Order Number:</strong> {invoice['order_number']}</p>
                        <p><strong>Transaction ID:</strong> {invoice['transaction_id']}</p>
                        <p><strong>Payment Method:</strong> {invoice['payment_method'].upper()}</p>
                        <p style="margin-top: 12px;">
                            <span class="badge">{invoice['status']}</span>
                        </p>
                    </div>
                </div>
                
                <table>
                    <thead>
                        <tr>
                            <th>Course / Item</th>
                            <th style="text-align: center;">Qty</th>
                            <th style="text-align: right;">Unit Price</th>
                            <th style="text-align: right;">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items_html}
                    </tbody>
                </table>
                
                <div class="totals">
                    <div class="total-row subtotal">
                        <span>Subtotal</span>
                        <span>₹{float(invoice['subtotal']):,.2f}</span>
                    </div>
                    <div class="total-row tax">
                        <span>GST (18%)</span>
                        <span>₹{float(invoice['tax_amount']):,.2f}</span>
                    </div>
                    <div class="total-row grand-total">
                        <span>Total Amount</span>
                        <span>₹{float(invoice['total_amount']):,.2f}</span>
                    </div>
                </div>
                
                <div class="footer">
                    <p><strong>Thank you for choosing FavLearn!</strong></p>
                    <p style="margin-top: 8px;">This is a computer-generated invoice and does not require a signature.</p>
                    <p style="margin-top: 16px;">For support, contact us at support@favlearn.com</p>
                </div>
            </div>
        </div>
    </body>
    </html>
    """
    
    return html
