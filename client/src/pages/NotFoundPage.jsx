import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Container } from '../components/ui/LayoutPrimitives';

export function NotFoundPage() {
  return (
    <section className="bg-white py-24 lg:py-32">
      <Container className="text-center">
        <p className="tabular-nums text-[0.8rem] font-semibold uppercase tracking-[0.1em] text-[#19A987]">
          404 — Page Not Found
        </p>
        <h1 className="text-page-title mt-3 font-bold text-[#123B45]">
          We could not find that page.
        </h1>
        <p className="mx-auto mt-3 max-w-md text-[0.95rem] text-[#718096]">
          The link may have moved or been typed incorrectly. Return to the homepage to explore MMCG
          India Solution services.
        </p>
        <div className="mt-7">
          <Button as={Link} to="/" variant="primary" size="lg">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Button>
        </div>
      </Container>
    </section>
  );
}
