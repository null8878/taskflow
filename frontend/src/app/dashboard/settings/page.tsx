"use client";

import { useEffect, useState } from "react";
import { User } from "@/types";
import { api } from "@/lib/api";
import { User as UserIcon } from "lucide-react";

export default function SettingsPage() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    api.getMe().then(setUser).catch(() => {});
  }, []);

  if (!user) return null;

  return (
    <div className="p-6 md:p-8">
      <h1 className="mb-2 text-2xl font-bold text-white">Settings</h1>
      <p className="mb-8 text-sm text-gray-400">Manage your account</p>

      <div className="max-w-lg space-y-6">
        <div className="card">
          <h2 className="mb-4 text-base font-semibold text-white">Profile</h2>
          <div className="flex items-center gap-4 mb-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent/20 text-accent">
              <UserIcon className="h-6 w-6" />
            </div>
            <div>
              <p className="font-medium text-white">{user.username}</p>
              <p className="text-sm text-gray-400">{user.email}</p>
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-500">
                Username
              </label>
              <input
                type="text"
                value={user.username}
                className="input"
                disabled
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-500">
                Email
              </label>
              <input
                type="email"
                value={user.email}
                className="input"
                disabled
              />
            </div>
            <p className="text-xs text-gray-600">
              Profile editing coming soon.
            </p>
          </div>
        </div>

        <div className="card">
          <h2 className="mb-4 text-base font-semibold text-white">
            Appearance
          </h2>
          <p className="text-sm text-gray-400">
            Dark mode is always on. Theme customization coming soon.
          </p>
        </div>
      </div>
    </div>
  );
}
