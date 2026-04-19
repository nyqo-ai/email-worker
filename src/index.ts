/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Bind resources to your worker in `wrangler.jsonc`. After adding bindings, a type definition for the
 * `Env` object can be regenerated with `npm run cf-typegen`.
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */
export interface Env {
  RESEND_API_KEY: string;
}

interface RequestBody {
  args: {
    to: string | string[];
    subject: string;
    html: string;
  };
}
export default {
	async fetch(request, env, ctx): Promise<Response> {
     if (request.method !== "POST") {
      return new Response("Only POST requests allowed", { status: 405 });
    }
    try {
       const body = (await request.json()) as RequestBody;
    const { to, subject, html } = body.args;

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
       	from: "Nyqo Health <onboarding@resend.dev>",
        to,
        subject,
        html,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Email failed: ${errorText}`);
    }

    return Response.json({ result: "Email sent successfully" });
    } catch (error) {
     	return new Response("Failed to send email", { status: 500 });
    }
		
  },
	// 	return new Response("Hello World!");
	// },
} satisfies ExportedHandler<Env>;




