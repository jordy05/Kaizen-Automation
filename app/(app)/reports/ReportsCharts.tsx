"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui";

export function ReportsCharts({
  perJob,
  totals,
}: {
  perJob: { job: string; sent: number; yes: number; no: number; noReply: number }[];
  totals: { yes: number; no: number; other: number; noReply: number };
}) {
  const pieData = [
    { name: "Yes", value: totals.yes, color: "#10b981" },
    { name: "No", value: totals.no, color: "#ef4444" },
    { name: "Other reply", value: totals.other, color: "#f59e0b" },
    { name: "No reply", value: totals.noReply, color: "#94a3b8" },
  ].filter((d) => d.value > 0);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Outreach by job</CardTitle>
        </CardHeader>
        <CardBody>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={perJob}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="job" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="yes" stackId="a" fill="#10b981" name="Yes" />
                <Bar dataKey="no" stackId="a" fill="#ef4444" name="No" />
                <Bar dataKey="noReply" stackId="a" fill="#cbd5e1" name="No reply" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Overall response mix</CardTitle>
        </CardHeader>
        <CardBody>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
