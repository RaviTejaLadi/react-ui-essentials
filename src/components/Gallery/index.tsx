import React, { forwardRef, ReactNode } from 'react';
import { cn } from '@/utils';
import { cva, VariantProps } from 'class-variance-authority';
import { Image, type ImageProps } from '../Image';

/**
 * Class-variance-authority style generator for {@link Gallery} layout patterns.
 */
const galleryVariants = cva('w-full min-w-0 max-w-full gap-3', {
  variants: {
    pattern: {
      grid: 'grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
      masonry:
        'columns-1 [column-gap:0.75rem] sm:columns-2 md:columns-3 lg:columns-4 [&>*]:mb-3',
      carousel:
        'flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-2 [-webkit-overflow-scrolling:touch]',
      asymmetric:
        'grid grid-cols-1 auto-rows-[160px] gap-3 sm:grid-cols-2 sm:auto-rows-[120px] md:grid-cols-4',
      compact:
        'grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6',
    },
  },
  defaultVariants: {
    pattern: 'grid',
  },
});

/**
 * Props for the {@link Gallery} component.
 */
interface GalleryProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof galleryVariants> {
  /** Media items, typically `GalleryImage` elements. */
  children: ReactNode;
  /**
   * Responsive gallery layout preset.
   * @default 'grid'
   */
  pattern?: 'grid' | 'masonry' | 'carousel' | 'asymmetric' | 'compact' | null;
  /** Additional CSS classes applied to the gallery container. */
  className?: string;
}

/**
 * Responsive Windows Photos-inspired media gallery supporting grid, masonry, carousel, asymmetric,
 * and compact layouts from mobile (`320px`) through desktop.
 *
 * @example
 * ```tsx
 * <Gallery pattern="asymmetric">
 *   <GalleryImage src="/photo-1.jpg" alt="Mountains" />
 *   <GalleryImage src="/photo-2.jpg" alt="Coastline" />
 *   <GalleryImage src="/photo-3.jpg" alt="Forest" />
 * </Gallery>
 * ```
 */
const Gallery = forwardRef<HTMLDivElement, GalleryProps>(
  ({ children, pattern, className, ...rest }, ref) => {
    const childArray = React.Children.toArray(children);

    const renderContent = () => {
      if (pattern === 'asymmetric') {
        return childArray.map((child, index) => (
          <div
            key={index}
            className={cn(
              'win-ui',
              'overflow-hidden rounded-xl border border-border/75 bg-muted/30 shadow-win-xs transition-transform duration-200 hover:-translate-y-0.5',
              index % 5 === 0 && 'sm:col-span-2 sm:row-span-2',
              index % 5 === 3 && 'sm:col-span-2',
              index % 5 === 4 && 'sm:row-span-2'
            )}
          >
            {child}
          </div>
        ));
      }

      if (pattern === 'carousel') {
        return childArray.map((child, index) => (
          <div
            key={index}
            className="w-[min(14rem,78vw)] shrink-0 snap-start overflow-hidden rounded-xl border border-border/75 shadow-win-xs"
          >
            {child}
          </div>
        ));
      }

      return childArray.map((child, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-xl border border-border/75 bg-muted/20 shadow-win-xs"
        >
          {child}
        </div>
      ));
    };

    return (
      <div
        ref={ref}
        className={cn(galleryVariants({ pattern }), className)}
        {...rest}
      >
        {renderContent()}
      </div>
    );
  }
);

Gallery.displayName = 'Gallery';

/**
 * Square-framed image tile designed for use inside {@link Gallery}.
 */
const GalleryImage = forwardRef<HTMLDivElement, ImageProps>(
  (
    { src, alt = 'Gallery image', className, variant = 'rounded', ...props },
    ref
  ) => (
    <div ref={ref} className="aspect-square overflow-hidden rounded-xl">
      <Image
        className="h-full w-full"
        imgClassName={cn(
          'h-full w-full object-cover transition-transform duration-300 ease-out hover:scale-105',
          className
        )}
        src={src}
        alt={alt}
        variant={variant}
        {...props}
      />
    </div>
  )
);

GalleryImage.displayName = 'GalleryImage';

const GalleryCompound = Object.assign(Gallery, {
  Image: GalleryImage,
});

export { GalleryCompound as Gallery, GalleryImage, galleryVariants };
export type { GalleryProps };
