'use client';
import React, { useState } from 'react'
import Image from 'next/image'

const ERROR_IMG_SRC =
    'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODgiIGhlaWdodD0iODgiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBvcGFjaXR5PSIuMyIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIzLjciPjxyZWN0IHg9IjE2IiB5PSIxNiIgd2lkdGg9IjU2IiBoZWlnaHQ9IjU2IiByeD0iNiIvPjxwYXRoIGQ9Im0xNiA1OCAxNi0xOCAzMiAzMiIvPjxjaXJjbGUgY3g9IjUzIiBjeT0iMzUiIHI9IjciLz48L3N2Zz4KCg=='

export function ImageWithFallback({ src, alt, className, style, ...rest }: React.ImgHTMLAttributes<HTMLImageElement>) {
    const [didError, setDidError] = useState(false)

    const handleError = () => {
        setDidError(true)
    }

    // Use simple img for now if src is external/dynamic to simplify config, or fallback to simple img if using Image component causes issues with unconfigured domains
    // For production quality, we should configure domains in next.config.js and use next/image properly.
    // Given external unsplash images, using <img> is safer for immediate dev without config edits.

    if (didError) {
        return (
            <div
                className={`inline-block bg-base-200 text-center align-middle ${className ?? ''}`}
                style={style}
            >
                <div className="flex items-center justify-center w-full h-full">
                    <img src={ERROR_IMG_SRC} alt="Error loading image" {...rest} />
                </div>
            </div>
        )
    }

    return (
        <img
            src={src}
            alt={alt}
            className={className}
            style={style}
            {...rest}
            onError={handleError}
        />
    )
}
