import Image from "next/image";
import AdminLoginForm from "@/components/admin/AdminLoginForm";

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F9FAFB] px-4 py-10 text-[#1F2937]">
      <section className="w-full max-w-md rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-sm sm:p-9">
        <Image
          src="/esv_logo.svg"
          alt="Everyday Service Volunteers logo"
          width={180}
          height={180}
          priority
          className="mx-auto mb-6 h-auto w-[180px]"
        />
        <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-[#1F2937]/70">
          ESV Organisation
        </p>
        <h1 className="text-3xl font-bold text-[#1F2937]">Admin Login</h1>
        <p className="mt-3 text-sm leading-6 text-[#1F2937]/75">
          Sign in with your ESV team account to continue.
        </p>
        <AdminLoginForm />
      </section>
    </div>
  );
}
