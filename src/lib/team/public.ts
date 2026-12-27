import "server-only";

import { createClient } from "@/lib/supabase/server";

export type PublishedTeamMember = {
  id: string;
  full_name: string;
  role_title: string;
  bio: string;
  photo_url: string | null;
};

export async function getPublishedTeamMembers(): Promise<
  PublishedTeamMember[]
> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("team_members")
    .select("id, full_name, role_title, bio, photo_url, sort_order, created_at")
    .eq("status", "published")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Unable to load published team members", error);
    throw new Error("Unable to load published team members.", { cause: error });
  }

  if (data === null) {
    throw new Error("The published team members query returned no data.");
  }

  return data.map((member) => ({
    id: member.id,
    full_name: member.full_name,
    role_title: member.role_title,
    bio: member.bio,
    photo_url: member.photo_url,
  }));
}
