import Link from "next/link"
import { Button } from "@/components/ui/button"
import { FileQuestion } from "lucide-react"

export default function NotFound() {
  return (
    <div className="container py-16 text-center">
      <FileQuestion className="h-16 w-16 mx-auto mb-6 text-muted-foreground" />
      <h1 className="text-3xl font-bold mb-4">Post Not Found</h1>
      <p className="text-muted-foreground mb-8 max-w-md mx-auto">
        The blog post you&apos;re looking for doesn&apos;t exist or may have been removed.
      </p>
      <Link href="/">
        <Button>Back to Home</Button>
      </Link>
    </div>
  )
}
