import { requireUser } from "@/lib/auth/get-user";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShareDialog } from "@/components/dashboard/share-dialog";

export default async function DashboardPage() {
  const user = await requireUser();

  return (
    <main className="container min-h-screen py-10">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Dashboard</h1>
          <p className="text-muted-foreground">{user.email ?? user.phone ?? "Signed in"}</p>
        </div>
        <form action="/auth/sign-out" method="post">
          <Button variant="outline" type="submit">
            Sign out
          </Button>
        </form>
      </div>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <div>
              <CardTitle>Wedding builder</CardTitle>
              <CardDescription>Onboarding starts in the next phase.</CardDescription>
            </div>
            <ShareDialog slug="priya-rohan-2026" coupleNames="Priya & Rohan" />
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Authenticated hosts will create and manage wedding invites from here.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
