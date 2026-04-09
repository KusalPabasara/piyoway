'use client';
import React, { useState } from 'react'
import Image, { ImageLoader } from 'next/image'

const ERROR_IMG_SRC =
    'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODgiIGhlaWdodD0iODgiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBvcGFjaXR5PSIuMyIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIzLjciPjxyZWN0IHg9IjE2IiB5PSIxNiIgd2lkdGg9IjU2IiBoZWlnaHQ9IjU2IiByeD0iNiIvPjxwYXRoIGQ9Im0xNiA1OCAxNi0xOCAzMiAzMiIvPjxjaXJjbGUgY3g9IjUzIiBjeT0iMzUiIHI9IjciLz48L3N2Zz4KCg=='

// Tiny blur placeholder (1x1 gray pixel)
const BLUR_DATA_URL = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCwAB//2Q=='

// Cloudinary loader — lets Cloudinary CDN handle resizing/format instead of VPS
const cloudinaryLoader: ImageLoader = ({ src, width, quality }) => {
    // Extract the path after /upload/ and inject transformations
    const parts = src.split('/upload/')
    if (parts.length !== 2) return src
    const transforms = `f_auto,q_${quality || 'auto'},w_${width},c_limit`
    return `${parts[0]}/upload/${transforms}/${parts[1]}`
}

const isCloudinaryUrl = (src: string) => src.includes('res.cloudinary.com')

interface ImageWithFallbackProps {
    src?: string;
    alt?: string;
    className?: string;
    style?: React.CSSProperties;
    priority?: boolean;
    sizes?: string;
    quality?: number;
    placeholder?: 'blur' | 'empty';
    [key: string]: unknown;
}

export function ImageWithFallback({ src, alt, className, style, priority, sizes, quality, placeholder = 'blur', ...rest }: ImageWithFallbackProps) {
    const [didError, setDidError] = useState(false)

    if (didError || !src) {
        return (
            <div
                className={`inline-block bg-base-200 text-center align-middle ${className ?? ''}`}
                style={style}
            >
                <div className="flex items-center justify-center w-full h-full">
                    <img src={ERROR_IMG_SRC} alt="Error loading image" />
                </div>
            </div>
        )
    }

    const useCloudinary = isCloudinaryUrl(src)
    // Local static files (public/) are already .webp — skip VPS-side optimization
    // to avoid 504 timeouts on single-CPU VPS during cold-cache resizing.
    const isLocalStatic = src.startsWith('/') && !src.startsWith('//')

    return (
        <Image
            src={src}
            alt={alt || ''}
            className={className}
            style={style}
            fill
            sizes={sizes || '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'}
            quality={quality || 80}
            priority={priority}
            loading={priority ? 'eager' : 'lazy'}
            placeholder={placeholder}
            blurDataURL={placeholder === 'blur' ? BLUR_DATA_URL : undefined}
            onError={() => setDidError(true)}
            unoptimized={isLocalStatic}
            {...(useCloudinary ? { loader: cloudinaryLoader, unoptimized: false } : {})}
        />
    )
}
