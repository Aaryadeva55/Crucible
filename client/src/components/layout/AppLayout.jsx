import Navbar from './Navbar'
import Footer from './Footer'
import { cn } from '../../utils/cn'

export default function AppLayout({ children, className = '', hideFooter = false }) {
  return (
    <div className="min-h-screen flex flex-col bg-canvas text-text">
      <Navbar />
      <main className={cn('flex-1', className)}>{children}</main>
      {!hideFooter && <Footer />}
    </div>
  )
}
