import Link from "next/link";
import { Button, Card, CardBody, Input, Label } from "@/components/ui";
import { MessageCircle } from "lucide-react";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500 text-white">
            <MessageCircle className="h-6 w-6" />
          </div>
          <span className="text-2xl font-semibold tracking-tight">RecruitWA</span>
        </div>
        <Card>
          <CardBody>
            <h1 className="text-lg font-semibold text-slate-900">Sign in</h1>
            <p className="mt-1 text-sm text-slate-500">
              Sign in to your agency&apos;s account.
            </p>
            <form className="mt-6 space-y-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="you@agency.com" required />
              </div>
              <div>
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" required />
              </div>
              <Link href="/" className="block">
                <Button type="button" className="w-full">
                  Sign in
                </Button>
              </Link>
            </form>
            <div className="mt-4 text-center text-sm text-slate-500">
              No account yet?{" "}
              <Link href="/signin" className="font-medium text-emerald-700 hover:text-emerald-800">
                Request access
              </Link>
            </div>
          </CardBody>
        </Card>
        <p className="mt-4 text-center text-xs text-slate-400">
          Prototype — auth is wired in the next phase.
        </p>
      </div>
    </div>
  );
}
