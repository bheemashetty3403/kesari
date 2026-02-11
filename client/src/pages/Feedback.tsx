import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useCreateFeedback } from "@/hooks/use-feedback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin } from "lucide-react";

export default function Feedback() {
  const { mutate: submitFeedback, isPending } = useCreateFeedback();
  const { register, handleSubmit, reset } = useForm();

  const onSubmit = (data: any) => {
    submitFeedback(data, {
      onSuccess: () => reset()
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Header */}
      <div className="bg-primary pt-32 pb-16 text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-display font-bold mb-4">Contact Us</h1>
          <p className="text-lg opacity-80">We'd love to hear from you. Get in touch with us.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 gap-12 max-w-5xl mx-auto">
          {/* Contact Info */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <div>
              <h2 className="text-2xl font-bold font-display mb-6">Get in Touch</h2>
              <p className="text-muted-foreground leading-relaxed mb-8">
                Have questions about our products or want to place a bulk order? 
                Reach out to us using the form or contact details below.
              </p>
            </div>

            <div className="space-y-6">
               <div className="flex items-start gap-4">
                 <div className="bg-secondary/30 p-3 rounded-full text-primary">
                   <MapPin className="w-6 h-6" />
                 </div>
                 <div>
                   <h4 className="font-bold">Visit Us</h4>
                   <p className="text-muted-foreground">123 Green Valley Road, Organic District, AP 530001</p>
                 </div>
               </div>

               <div className="flex items-start gap-4">
                 <div className="bg-secondary/30 p-3 rounded-full text-primary">
                   <Phone className="w-6 h-6" />
                 </div>
                 <div>
                   <h4 className="font-bold">Call Us</h4>
                   <p className="text-muted-foreground">+91 98765 43210</p>
                   <p className="text-xs text-muted-foreground">Mon - Sat, 9am - 6pm</p>
                 </div>
               </div>

               <div className="flex items-start gap-4">
                 <div className="bg-secondary/30 p-3 rounded-full text-primary">
                   <Mail className="w-6 h-6" />
                 </div>
                 <div>
                   <h4 className="font-bold">Email Us</h4>
                   <p className="text-muted-foreground">hello@sriyuvakesari.com</p>
                 </div>
               </div>
            </div>
          </motion.div>

          {/* Form */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-card p-8 rounded-3xl border border-border shadow-lg"
          >
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Your Name</Label>
                <Input id="name" {...register("name")} required placeholder="John Doe" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" {...register("email")} required placeholder="john@example.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone (Optional)</Label>
                <Input id="phone" {...register("phone")} placeholder="+91..." />
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea id="message" {...register("message")} required placeholder="How can we help you?" className="min-h-[120px]" />
              </div>
              <Button type="submit" className="w-full h-12 text-lg" disabled={isPending}>
                {isPending ? "Sending..." : "Send Message"}
              </Button>
            </form>
          </motion.div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
