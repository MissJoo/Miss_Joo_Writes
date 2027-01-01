import { useState } from "react";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Link } from "@/components/SiteLink";
import { CONTACT_EMAIL, composeEmail } from "@/lib/email";


const Contact = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const subject = `Message from ${formData.name} via Miss Joo Writes`;
    const body = [
      `Name: ${formData.name}`,
      `Email: ${formData.email}`,
      "",
      formData.message,
    ].join("\n");

    toast({
      title: "Opening a new email",
      description: "Your note is filled in. Press send so it reaches my inbox.",
    });

    composeEmail(subject, body);
    setIsSubmitting(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <Layout>
      {/* Contact hero and form */}
      <section className="flex min-h-[calc(100svh-85px)] items-center bg-journal-bg py-6 md:min-h-[calc(100svh-5rem)] md:py-10">
        <div className="container mx-auto max-w-5xl px-6 lg:px-12">
          <div className="grid items-center gap-4 md:grid-cols-[0.8fr_1.2fr] md:gap-12">
            <div className="mx-auto max-w-md space-y-2 text-center md:space-y-3 md:text-left">
              <span className="block animate-fade-in font-sans text-[10px] font-medium uppercase tracking-[0.3em] text-journal-gold">
                Connect
              </span>
              <h1 className="animate-fade-in-up font-serif text-3xl font-medium leading-tight text-journal-text md:text-5xl">
                Get in Touch
              </h1>
              <div className="mx-auto h-px w-12 bg-journal-champagne/40 md:mx-0"></div>
              <p className="font-sans text-xs font-light leading-relaxed text-journal-text-secondary md:text-base">
                Did an essay stay with you? Do you have a question, or a story of your own? Write to me. I read every message myself.
              </p>
            </div>

            <div className="mx-auto flex w-full max-w-sm flex-col justify-center rounded-xl border border-journal-border bg-journal-card p-6 shadow-sm [&_label]:block [&_label]:leading-none md:p-8">
              <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label htmlFor="name" className="text-[10px] tracking-widest uppercase text-journal-gold font-sans font-semibold">
                  Name
                </label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="h-11 rounded-none border-0 border-b border-journal-border/80 bg-transparent px-0 py-2 font-sans text-base md:text-base text-journal-text transition-colors placeholder:text-journal-muted/50 focus-visible:border-journal-gold focus-visible:ring-0"
                  placeholder="Your name"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="email" className="text-[10px] tracking-widest uppercase text-journal-gold font-sans font-semibold">
                  Email
                </label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="h-11 rounded-none border-0 border-b border-journal-border/80 bg-transparent px-0 py-2 font-sans text-base md:text-base text-journal-text transition-colors placeholder:text-journal-muted/50 focus-visible:border-journal-gold focus-visible:ring-0"
                  placeholder="Enter your email address"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="message" className="text-[10px] tracking-widest uppercase text-journal-gold font-sans font-semibold">
                  Message
                </label>
                <Textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={5}
                  className="min-h-32 resize-none rounded-none border-0 border-b border-journal-border/80 bg-transparent px-0 py-2 font-sans text-base md:text-base text-journal-text transition-colors placeholder:text-journal-muted/50 focus-visible:border-journal-gold focus-visible:ring-0"
                  placeholder="What's on your mind?"
                />
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-11 w-full rounded-full border-none bg-gold px-8 text-[11px] uppercase tracking-widest text-espresso shadow-sm transition-colors duration-300 hover:bg-gold-hover sm:w-auto"
                >
                  {isSubmitting ? "Opening..." : "Send My Note"}
                </Button>
                <p className="mt-4 font-sans text-xs font-light leading-relaxed text-journal-muted">
                  This opens a new email with your note filled in. You can also write to me directly at{" "}
                  <a href={`mailto:${CONTACT_EMAIL}`} className="text-journal-gold underline underline-offset-4">{CONTACT_EMAIL}</a>.
                </p>
                <p className="mt-2 font-sans text-xs font-light leading-relaxed text-journal-muted">
                  Writing about a collaboration?{" "}
                  <Link to="/work-with-me" className="text-journal-gold underline underline-offset-4">Go to Work With Me</Link>.
                </p>
              </div>
              </form>

            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Contact;
