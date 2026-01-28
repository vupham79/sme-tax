import Link from "next/link";
import { LayoutDashboard, Users, Calculator, PieChart, Settings, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

const navItems = [
    { name: "Tổng Quan", href: "/", icon: LayoutDashboard },
    { name: "Dự Toán Thuế", href: "/projection", icon: Calculator },
];

export function AppSidebar() {
    return (
        <div className="hidden border-r bg-card md:block w-64 min-h-screen fixed left-0 top-0 z-50">
            <div className="flex h-14 items-center border-b px-4">
                <Link className="flex items-center gap-2 font-semibold" href="/">
                    <span className="text-primary text-xl">BizCost VN</span>
                </Link>
            </div>
            <div className="flex-1 overflow-auto py-2">
                <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
                    {navItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-muted"
                        >
                            <item.icon className="h-4 w-4" />
                            {item.name}
                        </Link>
                    ))}
                </nav>
            </div>
        </div>
    );
}

import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from "@/components/ui/sheet";

export function MobileHeader() {
    return (
        <header className="flex h-14 items-center gap-4 border-b bg-card/60 backdrop-blur-md px-6 md:hidden sticky top-0 z-50">
            <Sheet>
                <SheetTrigger asChild>
                    <Button variant="ghost" size="sm" className="w-9 px-0 -ml-2">
                        <Menu className="h-5 w-5" />
                        <span className="sr-only">Toggle menu</span>
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-64 p-0">
                    <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                    <SheetDescription className="sr-only">
                        Mobile navigation menu for accessing different sections of the application.
                    </SheetDescription>
                    <div className="flex h-14 items-center border-b px-4 bg-violet-50/50">
                        <Link className="flex items-center gap-2 font-semibold" href="/">
                            <span className="text-primary text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600">BizCost VN</span>
                        </Link>
                    </div>
                    <div className="flex-1 overflow-auto py-2">
                        <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
                            {navItems.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-violet-50"
                                >
                                    <item.icon className="h-4 w-4" />
                                    {item.name}
                                </Link>
                            ))}
                        </nav>
                    </div>
                </SheetContent>
            </Sheet>
            <div className="w-full flex-1">
                <span className="font-semibold bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600">BizCost VN</span>
            </div>
        </header>
    )
}
