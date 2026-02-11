import { Link } from "wouter";
import { type Product } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Eye } from "lucide-react";
import { motion } from "framer-motion";
import { useCart } from "@/context/CartContext";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigation
    e.stopPropagation();
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      weight: product.weightOptions[0], // Default to first weight option
      quantity: 1,
      image: product.imageUrl,
    });
  };

  return (
    <Link href={`/products/${product.id}`}>
      <motion.div 
        whileHover={{ y: -8 }}
        className="group relative bg-card rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-border cursor-pointer h-full flex flex-col"
      >
        <div className="relative aspect-square overflow-hidden bg-secondary/20">
          <img 
            src={product.imageUrl} 
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-4">
            <Button size="icon" variant="secondary" className="rounded-full hover:bg-white hover:text-primary">
              <Eye className="w-5 h-5" />
            </Button>
            <Button 
              size="icon" 
              className="rounded-full bg-primary hover:bg-primary/90 text-white"
              onClick={handleQuickAdd}
            >
              <ShoppingCart className="w-5 h-5" />
            </Button>
          </div>
          {product.stock < 10 && product.stock > 0 && (
            <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-sm">
              Low Stock
            </span>
          )}
          {product.stock === 0 && (
            <span className="absolute top-3 left-3 bg-gray-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-sm">
              Sold Out
            </span>
          )}
        </div>
        
        <div className="p-5 flex flex-col flex-grow">
          <div className="text-xs text-accent font-bold tracking-wider uppercase mb-1">{product.category}</div>
          <h3 className="font-display font-bold text-lg text-foreground mb-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          <p className="text-muted-foreground text-sm line-clamp-2 mb-4 flex-grow">
            {product.description}
          </p>
          <div className="flex items-center justify-between mt-auto pt-4 border-t border-border">
            <span className="font-bold text-lg text-primary">₹{product.price}</span>
            <span className="text-xs text-muted-foreground">{product.weightOptions[0]}</span>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
