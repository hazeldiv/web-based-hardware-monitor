"use client";

import { useEffect, useState } from "react";
import { generateServicesMock, ServiceData } from "@/lib/mockData";
import { Search } from "lucide-react";

export function ServicesPanel() {
  const [data, setData] = useState<ServiceData>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const update = () => setData(generateServicesMock());
    update();
    const interval = setInterval(update, 30000); // 30s update
    return () => clearInterval(interval);
  }, []);

  const filtered = data.filter(s => s.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex flex-col h-full space-y-3">
      <div className="relative">
        <Search className="absolute left-2.5 top-1.5 text-text-muted" size={16} />
        <input 
          type="text" 
          placeholder="Filter services..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-bg-secondary border border-border-default rounded-md py-1 pl-9 pr-3 text-sm text-text-primary focus:outline-none focus:border-accent transition-colors"
        />
      </div>
      
      <div className="flex-1 overflow-auto rounded border border-border-default">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-zinc-900 [.light_&]:bg-zinc-100 text-text-muted sticky top-0 z-10">
            <tr>
              <th className="px-4 py-2 font-medium">Unit</th>
              <th className="px-4 py-2 font-medium">Load</th>
              <th className="px-4 py-2 font-medium">Active</th>
              <th className="px-4 py-2 font-medium">Sub</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-default">
            {filtered.map((service, i) => (
              <tr key={i} className="hover:bg-bg-card-hover transition-colors group">
                <td className="px-4 py-2 font-mono text-text-primary">{service.name}</td>
                <td className="px-4 py-2 text-text-secondary">{service.loadState}</td>
                <td className="px-4 py-2">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                    service.activeState === 'active' ? 'bg-status-ok/20 text-status-ok' :
                    service.activeState === 'failed' ? 'bg-status-critical/20 text-status-critical' :
                    'bg-bg-secondary text-text-muted'
                  }`}>
                    {service.activeState}
                  </span>
                </td>
                <td className="px-4 py-2 text-text-secondary">{service.subState}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="flex items-center justify-center h-20 text-text-muted text-sm">
            No services found.
          </div>
        )}
      </div>
    </div>
  );
}
