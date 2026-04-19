'use client';

import { NotebookPen } from 'lucide-react';

const FEEDBACK_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSddMqC4E_NJNcjc5VSZethimSgKW-o8N92eexc3LsOpz4218A/viewform?usp=publish-editor';

export const FeedbackButton = () => {
    return (
        <a
            href={FEEDBACK_FORM_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="Share feedback and report bugs"
            className="group fixed bottom-24 left-4 md:bottom-6 md:left-6 z-[119] inline-flex items-center gap-2 rounded-full border border-base-300/70 bg-base-100/95 px-3.5 py-3 text-sm font-semibold text-base-content/80 shadow-lg shadow-black/10 backdrop-blur-md transition-all duration-200 hover:scale-[1.03] hover:border-primary/25 hover:bg-base-100 hover:text-base-content"
        >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors group-hover:bg-primary/15 group-hover:text-primary-focus">
                <NotebookPen className="h-4.5 w-4.5" />
            </span>
            <span className="max-w-[9rem] truncate">Feedback</span>
        </a>
    );
};