import { WP_URL } from "astro:env/server";

export interface WordPressPost {
	id: number;
	date: string;
	slug: string;
	link: string;
	title: { rendered: string };
	excerpt: { rendered: string };
}

export interface PostsResult {
	posts: WordPressPost[];
	/** The REST call failed or did not return a list of posts. */
	unavailable: boolean;
	message: string;
}

export function wordpressOrigin(): string {
	return WP_URL.replace(/\/+$/, "");
}

export async function getPosts(limit = 6): Promise<PostsResult> {
	const perPage = Math.min(20, Math.max(1, Math.floor(limit)));
	const url = new URL("/wp-json/wp/v2/posts", `${wordpressOrigin()}/`);
	url.searchParams.set("per_page", String(perPage));
	url.searchParams.set("orderby", "date");
	url.searchParams.set("order", "desc");
	url.searchParams.set("_fields", "id,date,slug,link,title,excerpt");

	try {
		const response = await fetch(url, {
			headers: { Accept: "application/json" },
			signal: AbortSignal.timeout(8000),
		});

		if (!response.ok) {
			return {
				posts: [],
				unavailable: true,
				message: `De REST API antwoordde met status ${response.status}.`,
			};
		}

		const data: unknown = await response.json();
		if (!Array.isArray(data)) {
			return {
				posts: [],
				unavailable: true,
				message: "De REST API gaf geen lijst met berichten terug.",
			};
		}

		return {
			posts: data.filter(isPost),
			unavailable: false,
			message: "",
		};
	} catch {
		return {
			posts: [],
			unavailable: true,
			message: "Geen verbinding met WordPress.",
		};
	}
}

function isPost(value: unknown): value is WordPressPost {
	if (typeof value !== "object" || value === null) return false;
	const post = value as Record<string, unknown>;
	const title = post.title as Record<string, unknown> | undefined;
	const excerpt = post.excerpt as Record<string, unknown> | undefined;
	return (
		typeof post.id === "number" &&
		typeof post.date === "string" &&
		typeof post.slug === "string" &&
		typeof post.link === "string" &&
		typeof title?.rendered === "string" &&
		typeof excerpt?.rendered === "string"
	);
}

export function formatPostDate(iso: string): string {
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return "";
	return new Intl.DateTimeFormat("nl-NL", {
		day: "numeric",
		month: "long",
		year: "numeric",
	}).format(date);
}

/** Drop script tags from WordPress rendered HTML before it is inserted. */
export function wordpressHtml(html: string): string {
	return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
}

export function publicPostUrl(link: string): string | null {
	try {
		const url = new URL(link);
		if (url.protocol === "http:" || url.protocol === "https:") return url.href;
	} catch {
		return null;
	}
	return null;
}
