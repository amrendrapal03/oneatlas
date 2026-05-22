"use client";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { toast } from "sonner";

const MOCK_PROJECTS = [
  { id: "1", name: "CRM Dashboard", description: "Customer management tool", status: "live", updatedAt: "2h ago" },
  { id: "2", name: "Inventory Tracker", description: "Stock management system", status: "building", updatedAt: "5h ago" },
  { id: "3", name: "Support Portal", description: "Customer support interface", status: "draft", updatedAt: "1d ago" },
  { id: "4", name: "Analytics Board", description: "Sales analytics dashboard", status: "live", updatedAt: "2d ago" },
];

const statusConfig = {
  live: { label: "Live", color: "bg-green-100 text-green-700" },
  building: { label: "Building", color: "bg-blue-100 text-blue-700" },
  draft: { label: "Draft", color: "bg-gray-100 text-gray-600" },
  error: { label: "Error", color: "bg-red-100 text-red-700" },
};

export default function DashboardPage() {
  const { user } = useUser();

  return (
    <div className="p-8 max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back{user?.firstName ? `, ${user.firstName}` : ""} 👋
          </h1>
          <p className="text-gray-500 mt-1">Here are your projects</p>
        </div>
        <Link
  href="/builder"
  onClick={() => toast.success("Opening builder!")}
  className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-colors"
>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 5v14M5 12h14"/>
          </svg>
          New Project
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Projects", value: "4", icon: "▦", color: "bg-indigo-50 text-indigo-600" },
          { label: "Live", value: "2", icon: "●", color: "bg-green-50 text-green-600" },
          { label: "Building", value: "1", icon: "⟳", color: "bg-blue-50 text-blue-600" },
          { label: "Drafts", value: "1", icon: "✎", color: "bg-gray-50 text-gray-600" },
        ].map((stat) => (
          <div key={stat.label} className="bg-white border border-gray-100 rounded-2xl p-5">
            <div className={`w-9 h-9 rounded-xl ${stat.color} flex items-center justify-center text-lg mb-3`}>
              {stat.icon}
            </div>
            <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
            <div className="text-sm text-gray-500 mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-2 gap-4">
        {MOCK_PROJECTS.map((project) => {
          const status = statusConfig[project.status as keyof typeof statusConfig];
          return (
            <div key={project.id} className="bg-white border border-gray-100 rounded-2xl p-6 hover:border-indigo-200 hover:shadow-md transition-all group">
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                  {project.name.charAt(0)}
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${status.color}`}>
                  {status.label}
                </span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{project.name}</h3>
              <p className="text-sm text-gray-500 mb-4">{project.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">Updated {project.updatedAt}</span>
                <Link
                  href={`/builder?project=${project.id}`}
                  className="text-xs font-medium text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  Open →
                </Link>
              </div>
            </div>
          );
        })}

        {/* New Project Card */}
        <Link
          href="/builder"
          className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl p-6 flex flex-col items-center justify-center gap-3 hover:border-indigo-300 hover:bg-indigo-50 transition-all group"
        >
          <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center group-hover:border-indigo-300 transition-colors">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2.5">
              <path d="M12 5v14M5 12h14"/>
            </svg>
          </div>
          <span className="text-sm font-medium text-gray-500 group-hover:text-indigo-600 transition-colors">
            New Project
          </span>
        </Link>
      </div>
    </div>
  );
}