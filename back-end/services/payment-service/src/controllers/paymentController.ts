import { Request, Response } from "express";
import paypal from "@paypal/checkout-server-sdk";
import { client } from "../utils/paypalClient";
import Enrollment from "../../../../shared/models/Enrollment";
import Course from "../../../../shared/models/Course";

interface AuthRequest extends Request {
  user?: any;
}

// Create PayPal order
export const createPayment = async (req: AuthRequest, res: Response) => {
  try {
    const { enrollmentId, courseId } = req.body;
    const userId = req.user?._id || req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!enrollmentId || !courseId) {
      return res
        .status(400)
        .json({ message: "Enrollment ID and Course ID are required" });
    }

    // Verify enrollment belongs to user
    const enrollment = await Enrollment.findById(enrollmentId);
    if (!enrollment) {
      return res.status(404).json({ message: "Enrollment not found" });
    }

    if (enrollment.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        message: "You are not authorized to pay for this enrollment",
      });
    }

    if (enrollment.paymentStatus === "paid") {
      return res.status(400).json({
        message: "This enrollment has already been paid",
      });
    }

    // Get course details
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    if (course.price === 0) {
      return res.status(400).json({
        message: "This course is free and does not require payment",
      });
    }

    // Create PayPal order
    // Note: PayPal Sandbox only supports certain currencies (USD, EUR, GBP, etc.)
    // If course.price is in VND, convert to USD (approximately 24000 VND = 1 USD)
    // For testing, we assume price is already in USD or convert from VND
    const VND_TO_USD_RATE = 26000;
    const priceInUSD = course.price > 1000 ? course.price / VND_TO_USD_RATE : course.price;
    
    const request = new paypal.orders.OrdersCreateRequest();
    request.prefer("return=representation");
    request.requestBody({
      intent: "CAPTURE",
      purchase_units: [
        {
          reference_id: enrollmentId.toString(),
          description: `Payment for course: ${course.title}`,
          amount: {
            currency_code: "USD",
            value: priceInUSD.toFixed(2),
          },
        },
      ],
      application_context: {
        brand_name: "Course Platform",
        landing_page: "NO_PREFERENCE",
        user_action: "PAY_NOW",
        return_url: `${process.env.FRONTEND_URL || "http://localhost:3000"}/payment/success?enrollmentId=${enrollmentId}`,
        cancel_url: `${process.env.FRONTEND_URL || "http://localhost:3000"}/payment/cancel?enrollmentId=${enrollmentId}`,
      },
    });

    const order = await client().execute(request);

    res.status(201).json({
      orderId: order.result.id,
      approvalUrl: order.result.links?.find(
        (link: any) => link.rel === "approve"
      )?.href,
      enrollmentId,
      courseId,
    });
  } catch (err: any) {
    console.error("Error creating PayPal order:", err);
    res.status(500).json({
      message: err.message || "Failed to create payment order",
    });
  }
};

// Capture PayPal payment
export const capturePayment = async (req: AuthRequest, res: Response) => {
  try {
    const { orderId, enrollmentId } = req.body;
    const userId = req.user?._id || req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!orderId || !enrollmentId) {
      return res
        .status(400)
        .json({ message: "Order ID and Enrollment ID are required" });
    }

    // Verify enrollment
    const enrollment = await Enrollment.findById(enrollmentId);
    if (!enrollment) {
      return res.status(404).json({ message: "Enrollment not found" });
    }

    if (enrollment.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        message: "You are not authorized to capture this payment",
      });
    }

    // Capture the order
    const request = new paypal.orders.OrdersCaptureRequest(orderId);
    request.requestBody({});

    const capture = await client().execute(request);

    // Check if payment was successful
    if (capture.result.status === "COMPLETED") {
      const wasPending = enrollment.status === "pending";
      enrollment.paymentStatus = "paid";
      if (enrollment.status === "pending") {
        enrollment.status = "active";
      }
      await enrollment.save();

      // Increment totalEnrollments when enrollment becomes active
      if (wasPending) {
        await Course.findByIdAndUpdate(enrollment.courseId, {
          $inc: { totalEnrollments: 1 },
        });
      }

      res.status(200).json({
        message: "Payment captured successfully",
        paymentStatus: "paid",
        enrollment: enrollment,
        captureId: capture.result.id,
      });
    } else {
      res.status(400).json({
        message: "Payment was not completed",
        status: capture.result.status,
      });
    }
  } catch (err: any) {
    console.error("Error capturing payment:", err);
    res.status(500).json({
      message: err.message || "Failed to capture payment",
    });
  }
};

// Get payment status
export const getPaymentStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { enrollmentId } = req.params;
    const userId = req.user?._id || req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const enrollment = await Enrollment.findById(enrollmentId);
    if (!enrollment) {
      return res.status(404).json({ message: "Enrollment not found" });
    }

    if (enrollment.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        message: "You are not authorized to view this payment",
      });
    }

    res.status(200).json({
      paymentStatus: enrollment.paymentStatus,
      enrollment: enrollment,
    });
  } catch (err: any) {
    console.error("Error getting payment status:", err);
    res.status(500).json({
      message: err.message || "Failed to get payment status",
    });
  }
};

