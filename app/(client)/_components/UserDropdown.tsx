import {
  BookOpenIcon,
  ChevronDownIcon,
  Home,
  LayoutDashboardIcon,
  LogOutIcon,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { useSignOut } from "@/hooks/use-signout";

interface userProps {
  name: string;
  email: string;
  image: string;
}

const UserDropdown = ({ name, email, image }: userProps) => {
  const handleSignout = useSignOut();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" className="h-auto p-0 hover:bg-transparent">
            <Avatar>
              <AvatarImage src={image} alt="Profile image" />
              <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <ChevronDownIcon
              size={16}
              className="opacity-60"
              aria-hidden="true"
            />
          </Button>
        }
      />
      <DropdownMenuContent className="w-full min-w-64" align="end">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-medium text-foreground">
              {name}
            </span>
            <span className="truncate text-xs font-normal text-muted-foreground">
              {email}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            render={
              <Link href={"/"}>
                {" "}
                <Home size={16} className="opacity-60" aria-hidden="true" />
                <span>Home</span>
              </Link>
            }
          />
          <DropdownMenuItem
            render={
              <Link href={"/courses"}>
                {" "}
                <BookOpenIcon
                  size={16}
                  className="opacity-60"
                  aria-hidden="true"
                />
                <span>Courses</span>
              </Link>
            }
          />
          <DropdownMenuItem
            render={
              <Link href={"/dashboard"}>
                {" "}
                <LayoutDashboardIcon
                  size={16}
                  className="opacity-60"
                  aria-hidden="true"
                />
                <span>Dashboard</span>
              </Link>
            }
          />
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignout}>
          <LogOutIcon size={16} className="opacity-60" aria-hidden="true" />
          <span>Logout</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserDropdown;
