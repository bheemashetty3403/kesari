import { useParams, Link } from "wouter";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useOrder } from "@/hooks/use-orders";
import { Button } from "@/components/ui/button";
import { CheckCircle, Download, Home } from "lucide-react";
import { api, buildUrl } from "@shared/routes";

export default function Success() {
  const { id } = useParams();
  const { data: order, isLoading } = useOrder(Number(id));

  const handleDownloadInvoice = () => {
    // In a real app, this would trigger a PDF download endpoint
    // For now, we simulate or link to a placeholder
    window.open(`/api/orders/${id}/invoice`, '_blank');
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><div className="loader"></div></div>;
  if (!order) return <div>Order not found</div>;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-32 text-center">
        <div className="max-w-md mx-auto bg-card p-10 rounded-3xl shadow-lg border border-border">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-3xl font-display font-bold mb-2">Order Confirmed!</h1>
          <p className="text-muted-foreground mb-8">Thank you for your purchase. We have received your order.</p>
          
          <div className="bg-secondary/20 p-4 rounded-xl mb-8 text-left space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Order ID:</span>
              <span className="font-mono font-bold">#{order.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status:</span>
              <span className="font-bold text-primary">{order.orderStatus}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Amount:</span>
              <span className="font-bold">₹{order.totalAmount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Payment:</span>
              <span className="font-bold">{order.paymentMethod}</span>
            </div>
          </div>

          <div className="space-y-3">
             <Button variant="outline" className="w-full border-primary text-primary hover:bg-primary/5" onClick={handleDownloadInvoice}>
               <Download className="mr-2 w-4 h-4" /> Download Invoice
             </Button>
             <Link href="/">
               <Button className="w-full">
                 <Home className="mr-2 w-4 h-4" /> Back to Home
               </Button>
             </Link>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
