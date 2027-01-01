import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { LoaderCircle, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fetchCertificate } from "@/lib/learn";

/** A printable certificate. Anyone with the link can check it is genuine. */
const CertificatePage = () => {
  const { code = "" } = useParams();
  const { data, isLoading } = useQuery({ queryKey: ["learn", "certificate", code], queryFn: () => fetchCertificate(code) });

  if (isLoading) {
    return (
      <div className="flex justify-center py-20" role="status" aria-label="Loading certificate">
        <LoaderCircle className="h-9 w-9 animate-spin text-orange-500" />
      </div>
    );
  }
  if (!data) {
    return (
      <div className="py-20 text-center">
        <h1 className="text-2xl font-extrabold">Certificate not found</h1>
        <p className="mt-2 text-slate-600">Check the code and try again.</p>
        <Link to="/" className="mt-4 inline-block font-semibold text-orange-600 hover:underline">STEMbee Learn</Link>
      </div>
    );
  }

  const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(data.completed_at));

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-4 flex justify-end print:hidden">
        <Button variant="outline" onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" />Print or save as PDF</Button>
      </div>
      <section
        aria-label="Certificate"
        className="relative overflow-hidden rounded-[2rem] border-[10px] border-double border-orange-400 bg-white px-8 py-14 text-center shadow-xl print:shadow-none sm:px-16"
      >
        <img src="/logo/logoonly.png" alt="" className="mx-auto h-20 w-20" />
        <p className="mt-4 text-sm font-bold uppercase tracking-[0.3em] text-orange-600">Certificate of completion</p>
        <p className="mt-8 text-lg text-slate-600">This certifies that</p>
        <p className="mt-2 font-serif text-4xl font-bold text-slate-900 sm:text-5xl">{data.name}</p>
        <p className="mt-6 text-lg text-slate-600">has successfully completed</p>
        <p className="mt-2 text-2xl font-extrabold text-orange-600 sm:text-3xl">{data.course_title}</p>
        <p className="mt-6 text-slate-600">on {date}</p>
        <div className="mt-12 flex flex-wrap items-end justify-between gap-6 text-left text-sm">
          <div>
            <p className="border-t-2 border-slate-300 pt-1 font-semibold">STEMbee</p>
            <p className="text-slate-500">Coding, AI & Robotics for Kids</p>
          </div>
          <div className="text-right">
            <p className="text-slate-500">Certificate code</p>
            <p className="font-mono font-bold">{code.toUpperCase()}</p>
            <p className="text-xs text-slate-400">Check at learn.thestembee.com/certificates/{code.toUpperCase()}</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CertificatePage;
