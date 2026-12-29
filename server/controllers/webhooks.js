import { Webhook } from 'svix';
import User from '../models/User.js';

const getEmail = (data) => data?.email_addresses?.[0]?.email_address || "";
const getName = (data) => [data?.first_name, data?.last_name].filter(Boolean).join(" ").trim() || "User";

const clerkWebhooks = async (req, res) => {
  try {
    if (!process.env.CLERK_WEBHOOK_SECRET) {
      console.error("CLERK_WEBHOOK_SECRET is not configured");
      return res.status(500).json({ success: false, message: "Webhook not configured" });
    }

    const whook = new Webhook(process.env.CLERK_WEBHOOK_SECRET);
    const rawBody = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : JSON.stringify(req.body);

    const payload = whook.verify(rawBody, {
      "svix-id": req.headers["svix-id"],
      "svix-timestamp": req.headers["svix-timestamp"],
      "svix-signature": req.headers["svix-signature"],
    });

    const { data, type } = payload;

    switch (type) {
      case 'user.created': {
        await User.findOneAndUpdate(
          { _id: data.id },
          {
            $set: {
              _id: data.id,
              email: getEmail(data),
              image: data.image_url || "",
              name: getName(data),
            },
            $setOnInsert: { resume: "" },
          },
          { upsert: true, new: true }
        );
        return res.status(200).json({ success: true });
      }

      case 'user.updated': {
        await User.findByIdAndUpdate(data.id, {
          email: getEmail(data),
          image: data.image_url || "",
          name: getName(data),
        });
        return res.status(200).json({ success: true });
      }

      case 'user.deleted': {
        await User.findByIdAndDelete(data.id);
        return res.status(200).json({ success: true });
      }

      default:
        return res.status(200).json({ success: true });
    }
  } catch (error) {
    console.error("Webhook verification/processing error:", error.message);
    return res.status(400).json({ success: false, message: "Webhook verification failed" });
  }
};

export default clerkWebhooks;
