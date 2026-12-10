import { Heart } from 'lucide-react';
import { useWishlist } from '../../hooks/useWishlist';
import { IconButton } from '../ui/IconButton';

export function WishlistButton({ productId }: { productId: string }) {
  const wishlist = useWishlist();
  const saved = wishlist.has(productId);
  return (
    <IconButton
      className={saved ? 'wishlist-button is-saved' : 'wishlist-button'}
      label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
      aria-pressed={saved}
      onClick={() => wishlist.toggle(productId)}
    >
      <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
    </IconButton>
  );
}
