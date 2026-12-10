import type { ProductPresentationMetadata } from '../types';

const editorialMetadata = (imageSource: ProductPresentationMetadata['imageSource']): ProductPresentationMetadata => ({
  isDemoData: true,
  sourceType: 'owner-presentation',
  sourceUrl: null,
  lastVerifiedAt: null,
  imageSource,
  imageApprovalStatus: 'owner-supplied-presentation',
  presentationMode: 'illustrative',
});

export const collectionImages = [
  { slug: 'denim-jeans', number: '01', title: 'Denim Jeans', src: '/assets/collections/collection-denim-jeans.jpg', alt: 'Male fashion model in black denim, presenting the Denim Jeans collection', metadata: editorialMetadata('owner-editorial') },
  { slug: 'premium-denim', number: '02', title: 'Premium Denim', src: '/assets/collections/collection-premium-denim.jpg', alt: 'Close editorial view of black premium denim on a male model', metadata: editorialMetadata('owner-editorial') },
  { slug: 'plus-size-denim', number: '03', title: 'Plus Size Denim', src: '/assets/collections/collection-plus-size-denim.jpg', alt: 'Confident plus-size male model wearing relaxed dark denim', metadata: editorialMetadata('owner-editorial') },
] as const;

export const editorialImages = {
  foldedBlackDenim: { src: '/assets/brand/denim-folds-header.jpeg', originalName: 'download.jpeg', usage: 'header logo backing only', metadata: editorialMetadata('owner-editorial') },
  fitFabricFinish: { src: '/assets/brand/incoming/WhatsApp%20Image%202026-12-10%20at%201.24.35%20PM.jpeg', originalName: 'WhatsApp Image 2026-12-10 at 1.24.35 PM.jpeg', usage: 'Fit, Fabric, Finish only', metadata: editorialMetadata('owner-editorial') },
  fabricDetail: { src: '/assets/editorial/fabric-detail-editorial.jpg', originalName: 'fabric-detail-editorial.jpg', usage: 'Fit, Fabric, Finish supporting image', metadata: editorialMetadata('owner-editorial') },
  constructionDetail: { src: '/assets/editorial/denim-construction-detail.jpg', originalName: 'denim-construction-detail.jpg', usage: 'denim construction editorial section', metadata: editorialMetadata('owner-editorial') },
} as const;
