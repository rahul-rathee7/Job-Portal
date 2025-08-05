import { sendMail } from './sendmail.js';

// Email templates
const emailTemplates = {
    // Welcome email
    welcome: (userName) => ({
        subject: '🎉 Welcome to HireHub!',
        text: `Hello ${userName}, welcome to HireHub!`,
        html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <h2>Welcome to <span style="color: #4f46e5;">HireHub</span>, ${userName}!</h2>
                <p>We're thrilled to have you on board.</p>
                <p>Your account has been successfully created and you're ready to start exploring exciting opportunities.</p>
                <hr style="border: none; border-top: 1px solid #eee;">
                <p style="font-size: 14px; color: #888;">If you have any questions, feel free to reply to this email.</p>
                <p>🚀 Let's get started!</p>
                <p><strong>- HireHub Team</strong></p>
            </div>
        `
    }),

    // Job application submitted
    applicationSubmitted: (jobTitle, companyName) => ({
        subject: '✅ Job Application Submitted Successfully',
        text: `Your application for ${jobTitle} at ${companyName} has been submitted.`,
        html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <h2>Application Submitted Successfully! 🎉</h2>
                <p>Your application for <strong>${jobTitle}</strong> at <strong>${companyName}</strong> has been submitted successfully.</p>
                <p>We'll notify you once the company reviews your application.</p>
                <hr style="border: none; border-top: 1px solid #eee;">
                <p style="font-size: 14px; color: #888;">Good luck with your application!</p>
                <p><strong>- HireHub Team</strong></p>
            </div>
        `
    }),

    // Application status update
    applicationStatusUpdate: (jobTitle, companyName, status) => ({
        subject: `📋 Application Status Update - ${status.toUpperCase()}`,
        text: `Your application for ${jobTitle} at ${companyName} has been ${status}.`,
        html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <h2>Application Status Update</h2>
                <p>Your application for <strong>${jobTitle}</strong> at <strong>${companyName}</strong> has been <strong style="color: ${status === 'accepted' ? '#10b981' : status === 'rejected' ? '#ef4444' : '#f59e0b'}">${status.toUpperCase()}</strong>.</p>
                ${status === 'accepted' ? '<p>🎉 Congratulations! The company is interested in your profile.</p>' : ''}
                ${status === 'rejected' ? '<p>Don\'t worry, there are many more opportunities waiting for you.</p>' : ''}
                <hr style="border: none; border-top: 1px solid #eee;">
                <p style="font-size: 14px; color: #888;">Keep exploring more opportunities!</p>
                <p><strong>- HireHub Team</strong></p>
            </div>
        `
    }),

    // New application received (for recruiter)
    newApplicationReceived: (jobTitle, applicantName) => ({
        subject: '📝 New Job Application Received',
        text: `A new application has been received for ${jobTitle} from ${applicantName}.`,
        html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <h2>New Application Received! 📝</h2>
                <p>A new application has been received for <strong>${jobTitle}</strong> from <strong>${applicantName}</strong>.</p>
                <p>Please review the application and update the status accordingly.</p>
                <hr style="border: none; border-top: 1px solid #eee;">
                <p style="font-size: 14px; color: #888;">Login to your dashboard to review the application.</p>
                <p><strong>- HireHub Team</strong></p>
            </div>
        `
    }),

    // Job posted successfully
    jobPosted: (jobTitle, companyName) => ({
        subject: '✅ Job Posted Successfully',
        text: `Your job posting "${jobTitle}" at ${companyName} has been published successfully.`,
        html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <h2>Job Posted Successfully! ✅</h2>
                <p>Your job posting <strong>"${jobTitle}"</strong> at <strong>${companyName}</strong> has been published successfully.</p>
                <p>Job seekers can now view and apply for this position.</p>
                <hr style="border: none; border-top: 1px solid #eee;">
                <p style="font-size: 14px; color: #888;">You'll receive notifications when applications are submitted.</p>
                <p><strong>- HireHub Team</strong></p>
            </div>
        `
    }),

    // Password reset
    passwordReset: (resetLink) => ({
        subject: '🔐 Password Reset Request',
        text: 'You have requested to reset your password. Click the link to proceed.',
        html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <h2>Password Reset Request 🔐</h2>
                <p>You have requested to reset your password.</p>
                <p>Click the button below to reset your password:</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${resetLink}" style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Reset Password</a>
                </div>
                <p style="font-size: 14px; color: #888;">If you didn't request this, please ignore this email.</p>
                <p><strong>- HireHub Team</strong></p>
            </div>
        `
    }),

    // Account verification
    accountVerification: (verificationLink) => ({
        subject: '✅ Verify Your Account',
        text: 'Please verify your account by clicking the verification link.',
        html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <h2>Verify Your Account ✅</h2>
                <p>Please verify your account by clicking the button below:</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${verificationLink}" style="background-color: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Verify Account</a>
                </div>
                <p style="font-size: 14px; color: #888;">This link will expire in 24 hours.</p>
                <p><strong>- HireHub Team</strong></p>
            </div>
        `
    })
};

// Notification service
export const notificationService = {
    // Send welcome email
    sendWelcomeEmail: async (email, userName) => {
        try {
            const template = emailTemplates.welcome(userName);
            await sendMail(email, template.subject, template.text, template.html);
            console.log(`Welcome email sent to ${email}`);
        } catch (error) {
            console.error('Error sending welcome email:', error);
        }
    },

    // Send application submitted notification
    sendApplicationSubmittedEmail: async (email, jobTitle, companyName) => {
        try {
            const template = emailTemplates.applicationSubmitted(jobTitle, companyName);
            await sendMail(email, template.subject, template.text, template.html);
            console.log(`Application submitted email sent to ${email}`);
        } catch (error) {
            console.error('Error sending application submitted email:', error);
        }
    },

    // Send application status update
    sendApplicationStatusUpdate: async (email, jobTitle, companyName, status) => {
        try {
            const template = emailTemplates.applicationStatusUpdate(jobTitle, companyName, status);
            await sendMail(email, template.subject, template.text, template.html);
            console.log(`Application status update email sent to ${email}`);
        } catch (error) {
            console.error('Error sending application status update email:', error);
        }
    },

    // Send new application notification to recruiter
    sendNewApplicationNotification: async (email, jobTitle, applicantName) => {
        try {
            const template = emailTemplates.newApplicationReceived(jobTitle, applicantName);
            await sendMail(email, template.subject, template.text, template.html);
            console.log(`New application notification sent to ${email}`);
        } catch (error) {
            console.error('Error sending new application notification:', error);
        }
    },

    // Send job posted notification
    sendJobPostedNotification: async (email, jobTitle, companyName) => {
        try {
            const template = emailTemplates.jobPosted(jobTitle, companyName);
            await sendMail(email, template.subject, template.text, template.html);
            console.log(`Job posted notification sent to ${email}`);
        } catch (error) {
            console.error('Error sending job posted notification:', error);
        }
    },

    // Send password reset email
    sendPasswordResetEmail: async (email, resetLink) => {
        try {
            const template = emailTemplates.passwordReset(resetLink);
            await sendMail(email, template.subject, template.text, template.html);
            console.log(`Password reset email sent to ${email}`);
        } catch (error) {
            console.error('Error sending password reset email:', error);
        }
    },

    // Send account verification email
    sendAccountVerificationEmail: async (email, verificationLink) => {
        try {
            const template = emailTemplates.accountVerification(verificationLink);
            await sendMail(email, template.subject, template.text, template.html);
            console.log(`Account verification email sent to ${email}`);
        } catch (error) {
            console.error('Error sending account verification email:', error);
        }
    }
}; 