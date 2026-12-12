import type { Tone } from "@/components/shared/badge";
import type { Role } from "@/features/activity/types";

export const ROLE_LABEL: Record<Role, string> = { owner: "Family Admin", adult: "Adult Member", child: "Child Member", helper: "Household Helper" };
export const ROLE_TONE: Record<Role, Tone> = { owner: "mint", adult: "periwinkle", child: "lavender", helper: "teal" };
export const ASSIGNABLE_ROLES: Exclude<Role, "owner">[] = ["adult", "child", "helper"];

export const inviteMessage = (code: string) => `Halo! Yuk bergabung dengan keluarga kita di Homify. Masukkan kode undangan ini untuk bergabung: ${code}.`;
export const whatsappUrl = (code: string) => `https://wa.me/?text=${encodeURIComponent(inviteMessage(code))}`;
export const joinLink = (origin: string, code: string) => `${origin}/setup/join?code=${code}`;
