import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mail, Phone, MapPin, MessageCircle } from 'lucide-react';
import { BRAND, AUDIENCE_GATEWAYS } from '../data/siteData';
import { Badge } from '../components/ui/Badge';
import { Container, SectionHeader } from '../components/ui/LayoutPrimitives';
import { Reveal } from '../components/ui/MotionPrimitives';

export function ContactPage() {
  const whatsappDigits = BRAND.whatsappNumber.replace(/\D/g, '');
  const whatsappHref = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        'Hello MMCG India Solution team, I would like to connect regarding your services.'
      )}`
    : null;

  return (
    <div className="bg-white">
      <section className="border-b border-[#E8EDF2] bg-[#F7FAFC]/70 py-16 lg:py-22">
        <Container>
          <div className="max-w-3xl">
            <Badge tone="blue">Contact Us</Badge>
            <h1 className="text-page-title mt-4 font-bold text-[#123B45]">
              Direct Channels for Students, Colleges &amp; Corporate Teams.
            </h1>
            <p className="mt-5 text-[1.02rem] leading-[1.68] text-[#718096]">
              Choose the dedicated enquiry form below for structured routing to our team, or reach
              out through our configured business contact channels.
            </p>
          </div>
        </Container>
      </section>

      <section className="border-b border-[#E8EDF2] py-20">
        <Container>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Business Details Column */}
            <div className="space-y-5 lg:col-span-5">
              <SectionHeader
                eyebrow="Business Information"
                title={BRAND.shortName}
                description="Official contact details are configured via environment settings to ensure verified accuracy."
              />

              <div className="space-y-3.5 pt-2">
                <div className="flex items-start gap-3.5 rounded-[14px] border border-[#E8EDF2] bg-[#F7FAFC]/60 p-4">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#123B45]" aria-hidden="true" />
                  <div>
                    <p className="text-[0.76rem] font-semibold uppercase tracking-[0.06em] text-[#718096]">
                      Official Email
                    </p>
                    {BRAND.contactEmail ? (
                      <a
                        href={`mailto:${BRAND.contactEmail}`}
                        className="mt-0.5 block text-[0.94rem] font-medium text-[#123B45] hover:text-[#19A987]"
                      >
                        {BRAND.contactEmail}
                      </a>
                    ) : (
                      <p className="mt-0.5 text-[0.9rem] text-[#293638]">
                        Use our structured enquiry forms to reach all four founders directly.
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-[14px] border border-[#E8EDF2] bg-[#F7FAFC]/60 p-4">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#123B45]" aria-hidden="true" />
                  <div>
                    <p className="text-[0.76rem] font-semibold uppercase tracking-[0.06em] text-[#718096]">
                      Phone
                    </p>
                    {BRAND.contactPhone ? (
                      <a
                        href={`tel:${BRAND.contactPhone}`}
                        className="mt-0.5 block text-[0.94rem] font-medium text-[#123B45] hover:text-[#19A987]"
                      >
                        {BRAND.contactPhone}
                      </a>
                    ) : (
                      <p className="mt-0.5 text-[0.9rem] text-[#293638]">
                        Submit an enquiry with your preferred time and our team will call you back.
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-[14px] border border-[#E8EDF2] bg-[#F7FAFC]/60 p-4">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#123B45]" aria-hidden="true" />
                  <div>
                    <p className="text-[0.76rem] font-semibold uppercase tracking-[0.06em] text-[#718096]">
                      Office Location
                    </p>
                    <p className="mt-0.5 text-[0.9rem] text-[#293638]">
                      {BRAND.officeLocation ||
                        'Official office details available upon confirmed partnership enquiry.'}
                    </p>
                  </div>
                </div>

                {/* WhatsApp Direct Connect */}
                <div className="rounded-[14px] border border-[#c8eee2] bg-[#E6F7F2]/65 p-5">
                  <div className="flex items-center gap-2.5 text-[#0F766E]">
                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                    <h2 className="text-[0.98rem] font-semibold text-[#123B45]">
                      WhatsApp Direct Connect
                    </h2>
                  </div>
                  <p className="mt-2 text-[0.86rem] leading-relaxed text-[#293638]/85">
                    {whatsappHref
                      ? 'Prefer a quick message? Start a direct conversation on WhatsApp.'
                      : 'Prefer messaging? Submit an enquiry with your phone number for a prompt team follow-up.'}
                  </p>
                  {whatsappHref ? (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-[10px] bg-[#19A987] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#148e71]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      Chat on WhatsApp
                    </a>
                  ) : (
                    <Link
                      to="/enquire"
                      className="mt-4 inline-flex items-center gap-1.5 text-[0.86rem] font-semibold text-[#0F766E] hover:text-[#123B45]"
                    >
                      Use Structured Enquiry Form
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
            </div>

            {/* Structured Enquiry Router */}
            <Reveal className="lg:col-span-7">
              <div className="rounded-[18px] border border-[#E8EDF2] bg-white p-7 shadow-[0_1px_2px_rgba(18,59,69,0.03)] sm:p-9">
                <h2 className="text-[1.45rem] font-semibold text-[#123B45]">
                  Select Your Enquiry Journey
                </h2>
                <p className="mt-2 text-[0.92rem] text-[#718096]">
                  Every submission generates a unique tracking reference and routes immediately to
                  the responsible MMCG founder role.
                </p>

                <div className="mt-7 space-y-3.5">
                  {AUDIENCE_GATEWAYS.map((g) => (
                    <Link
                      key={g.id}
                      to={g.to}
                      className={`group flex flex-col justify-between gap-4 rounded-[14px] border border-[#E8EDF2] border-l-[4px] p-5 transition-all hover:bg-[#F7FAFC]/80 sm:flex-row sm:items-center ${
                        g.id === 'student'
                          ? 'border-l-[#3b82f6]'
                          : g.id === 'college'
                          ? 'border-l-[#19A987]'
                          : 'border-l-[#db2777]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2.5">
                          <h3 className="text-[1.06rem] font-semibold text-[#123B45]">{g.title}</h3>
                          <Badge tone={g.tone}>{g.badge}</Badge>
                        </div>
                        <p className="mt-1.5 text-[0.87rem] text-[#718096]">{g.description}</p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1.5 text-[0.86rem] font-semibold text-[#123B45] group-hover:text-[#19A987]">
                        Open Form
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>
    </div>
  );
}
