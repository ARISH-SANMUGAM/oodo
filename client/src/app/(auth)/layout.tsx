export default function AuthLayout({
    children,
}: {
    children: React.ReactNode
}) {
    // Removed the centering/max-width constraints from the layout 
    // to allow specific auth pages (like the new full-screen split login) 
    // to utilize the entire browser viewport effectively.
    return (
        <div className="min-h-screen bg-white">
            {children}
        </div>
    )
}
