import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function Dashboard() {
  const { userId } = await auth();
  
  // Redirect to sign-in if not authenticated
  if (!userId) {
    redirect("/");
  }

  const user = await currentUser();

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Welcome Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Welcome to your Dashboard
            </h1>
            <p className="text-muted-foreground">
              Hello {user?.firstName || user?.emailAddresses[0]?.emailAddress}! 
              This is your protected dashboard area.
            </p>
          </div>

          {/* Dashboard Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <div className="bg-card text-card-foreground rounded-lg border p-6">
              <h3 className="text-lg font-semibold mb-2">Profile</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Manage your account settings and preferences.
              </p>
              <div className="space-y-2 text-sm">
                <p><span className="font-medium">Name:</span> {user?.firstName} {user?.lastName}</p>
                <p><span className="font-medium">Email:</span> {user?.emailAddresses[0]?.emailAddress}</p>
                <p><span className="font-medium">Member since:</span> {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</p>
              </div>
            </div>

            <div className="bg-card text-card-foreground rounded-lg border p-6">
              <h3 className="text-lg font-semibold mb-2">Activity</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Track your recent activity and usage.
              </p>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Sessions</span>
                  <span className="font-medium">0</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Last login</span>
                  <span className="font-medium">Now</span>
                </div>
              </div>
            </div>

            <div className="bg-card text-card-foreground rounded-lg border p-6">
              <h3 className="text-lg font-semibold mb-2">Quick Actions</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Common tasks and shortcuts.
              </p>
              <div className="space-y-2">
                <button className="w-full text-left px-3 py-2 text-sm bg-secondary hover:bg-secondary/80 rounded transition-colors">
                  Update Profile
                </button>
                <button className="w-full text-left px-3 py-2 text-sm bg-secondary hover:bg-secondary/80 rounded transition-colors">
                  Settings
                </button>
              </div>
            </div>
          </div>

          {/* Stats Section */}
          <div className="bg-card text-card-foreground rounded-lg border p-6">
            <h3 className="text-lg font-semibold mb-4">Dashboard Overview</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-primary/5 rounded-lg">
                <div className="text-2xl font-bold text-primary">0</div>
                <div className="text-sm text-muted-foreground">Projects</div>
              </div>
              <div className="text-center p-4 bg-secondary/20 rounded-lg">
                <div className="text-2xl font-bold text-secondary-foreground">0</div>
                <div className="text-sm text-muted-foreground">Tasks</div>
              </div>
              <div className="text-center p-4 bg-accent/20 rounded-lg">
                <div className="text-2xl font-bold text-accent-foreground">1</div>
                <div className="text-sm text-muted-foreground">Active Users</div>
              </div>
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <div className="text-2xl font-bold text-muted-foreground">100%</div>
                <div className="text-sm text-muted-foreground">Uptime</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


