"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  isAdminRole,
  adminRoleLabels,
  adminRoles,
  type AdminRole,
} from "@/lib/admin/roles";
import type { Worker } from "./types";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export default function WorkersManager({
  workers,
  currentUserId,
}: {
  workers: Worker[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminRole>("contributor");
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [roleDrafts, setRoleDrafts] = useState<Record<string, AdminRole>>({});
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function createWorker(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPendingAction("create");
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const response = await fetch("/api/admin/workers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          role,
          temporaryPassword,
        }),
      });
      await ensureApiSuccess(response);
      setFullName("");
      setEmail("");
      setRole("contributor");
      setTemporaryPassword("");
      setSuccessMessage("Worker account created. Share the temporary password securely.");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to create worker account.",
      );
    } finally {
      setPendingAction(null);
    }
  }

  async function updateWorkerRole(worker: Worker) {
    const requestedRole = roleDrafts[worker.id] ?? worker.role;
    if (requestedRole === worker.role) return;

    setPendingAction(`role:${worker.id}`);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const response = await fetch(
        `/api/admin/workers/${encodeURIComponent(worker.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role: requestedRole }),
        },
      );
      await ensureApiSuccess(response);
      setSuccessMessage(`Updated ${worker.email}'s role.`);
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to update worker role.",
      );
    } finally {
      setPendingAction(null);
    }
  }

  async function removeWorker(worker: Worker) {
    if (worker.id === currentUserId) {
      setErrorMessage("You cannot remove your own worker account.");
      return;
    }
    if (
      !window.confirm(
        `Permanently remove ${worker.fullName || worker.email}'s Auth account and access? This cannot be undone.`,
      )
    ) {
      return;
    }

    setPendingAction(`remove:${worker.id}`);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const response = await fetch(
        `/api/admin/workers/${encodeURIComponent(worker.id)}`,
        { method: "DELETE" },
      );
      await ensureApiSuccess(response);
      setSuccessMessage(`Removed access for ${worker.email}.`);
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to remove worker access.",
      );
      router.refresh();
    } finally {
      setPendingAction(null);
    }
  }

  const isPending = pendingAction !== null;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-xl font-bold text-army-green">Create worker account</h2>
        <p className="mt-1 text-sm text-[#1F2937]/70">
          The email will be confirmed so the worker can sign in with the temporary password.
        </p>
        <form
          className="mt-5 grid gap-4 sm:grid-cols-2"
          onSubmit={(event) => void createWorker(event)}
        >
          <label className="text-sm font-semibold text-[#1F2937]">
            Full name
            <input
              required
              maxLength={120}
              disabled={isPending}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] px-3 py-2.5 font-normal"
            />
          </label>
          <label className="text-sm font-semibold text-[#1F2937]">
            Email
            <input
              required
              type="email"
              autoComplete="email"
              disabled={isPending}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] px-3 py-2.5 font-normal"
            />
          </label>
          <label className="text-sm font-semibold text-[#1F2937]">
            Role
            <select
              value={role}
              disabled={isPending}
              onChange={(event) => {
                if (isAdminRole(event.target.value)) {
                  setRole(event.target.value);
                }
              }}
              className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2.5 font-normal"
            >
              {adminRoles.map((option) => (
                <option key={option} value={option}>
                  {adminRoleLabels[option]}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold text-[#1F2937]">
            Temporary password
            <input
              required
              type="password"
              autoComplete="new-password"
              minLength={12}
              maxLength={128}
              disabled={isPending}
              value={temporaryPassword}
              onChange={(event) => setTemporaryPassword(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E5E7EB] px-3 py-2.5 font-normal"
            />
            <span className="mt-1 block text-xs font-normal text-[#1F2937]/60">
              Use at least 12 characters. Do not send it over an insecure channel.
            </span>
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-army-green px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#22371F] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pendingAction === "create" ? "Creating account..." : "Create worker"}
            </button>
          </div>
        </form>
      </section>

      {errorMessage ? (
        <p role="alert" className="rounded-lg border border-[#E85D75]/30 bg-[#E85D75]/10 px-4 py-3 text-sm text-[#7F1D1D]">
          {errorMessage}
        </p>
      ) : null}
      {successMessage ? (
        <p role="status" className="rounded-lg border border-army-green/20 bg-[#EAF2E6] px-4 py-3 text-sm text-army-green">
          {successMessage}
        </p>
      ) : null}

      <section className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-sm">
        <div className="border-b border-[#E5E7EB] px-5 py-4">
          <h2 className="text-xl font-bold text-army-green">Worker accounts</h2>
        </div>
        {workers.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-190 text-left text-sm">
              <thead className="bg-[#F9FAFB] text-xs uppercase tracking-wide text-[#1F2937]/70">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">Name</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Email</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Role</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Created</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {workers.map((worker) => {
                  const selectedRole = roleDrafts[worker.id] ?? worker.role;
                  const self = worker.id === currentUserId;
                  const rowPending =
                    pendingAction === `role:${worker.id}` ||
                    pendingAction === `remove:${worker.id}`;

                  return (
                    <tr key={worker.id}>
                      <td className="px-5 py-4 font-semibold text-[#1F2937]">
                        {worker.fullName?.trim() || "Name not assigned"}
                        {self ? <span className="ml-2 text-xs text-[#1F2937]/60">(you)</span> : null}
                      </td>
                      <td className="px-5 py-4 text-[#1F2937]/80">{worker.email}</td>
                      <td className="px-5 py-4">
                        <select
                          aria-label={`Role for ${worker.email}`}
                          value={selectedRole}
                          disabled={isPending || self}
                          onChange={(event) => {
                                        const nextRole = event.target.value;
                                        if (isAdminRole(nextRole)) {
                              setRoleDrafts((drafts) => ({
                                ...drafts,
                                            [worker.id]: nextRole,
                              }));
                            }
                          }}
                          className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-2"
                        >
                          {adminRoles.map((option) => (
                            <option key={option} value={option}>
                              {adminRoleLabels[option]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-[#1F2937]/75">
                        {dateFormatter.format(new Date(worker.createdAt))}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={isPending || self || selectedRole === worker.role}
                            onClick={() => void updateWorkerRole(worker)}
                            className="rounded-lg border border-army-green px-3 py-2 text-xs font-semibold text-army-green hover:bg-[#EAF2E6] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {pendingAction === `role:${worker.id}` ? "Saving..." : "Save role"}
                          </button>
                          <button
                            type="button"
                            disabled={isPending || self}
                            onClick={() => void removeWorker(worker)}
                            className="rounded-lg border border-[#991B1B] px-3 py-2 text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {pendingAction === `remove:${worker.id}` ? "Removing..." : "Remove access"}
                          </button>
                        </div>
                        {rowPending ? (
                          <span className="sr-only" role="status">Saving worker changes</span>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-8 text-center text-sm text-[#1F2937]/70">
            No worker accounts found.
          </p>
        )}
      </section>
    </div>
  );
}

async function ensureApiSuccess(response: Response) {
  if (response.ok) return;

  let errorMessage = "Unable to complete worker account request.";
  try {
    const payload = (await response.json()) as { error?: unknown };
    if (typeof payload.error === "string") errorMessage = payload.error;
  } catch {
    throw new Error(errorMessage);
  }
  throw new Error(errorMessage);
}
