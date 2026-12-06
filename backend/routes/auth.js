const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { OAuth2Client } = require("google-auth-library");
const User = require("../models/User");

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "617618231396-bg7tpm8agijtenmjuqqobaoc0bghjj4p.apps.googleusercontent.com";
const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

// In-Memory Storage Adapter for local development or when MONGO_URI is omitted
const inMemoryUsers = new Map();

function isMongoConnected() {
    return mongoose.connection && mongoose.connection.readyState === 1;
}

async function findUserByEmail(email) {
    if (isMongoConnected()) {
        return await User.findOne({ email });
    }
    return inMemoryUsers.get(email) || null;
}

async function findUserById(id) {
    if (isMongoConnected()) {
        return await User.findById(id);
    }
    for (const u of inMemoryUsers.values()) {
        if (String(u._id) === String(id) || String(u.id) === String(id)) {
            return u;
        }
    }
    return null;
}

async function createUser(userData) {
    if (isMongoConnected()) {
        return await User.create(userData);
    }
    const id = "user_" + Date.now() + "_" + Math.floor(Math.random() * 10000);
    const user = {
        _id: id,
        id: id,
        ...userData,
        vanity: userData.vanity || [],
        lifestyleLogs: userData.lifestyleLogs || [],
        progressPhotos: userData.progressPhotos || { baseline: "", current: "" },
        routineHistory: userData.routineHistory || [],
        async save() {
            inMemoryUsers.set(this.email, this);
            return this;
        }
    };
    inMemoryUsers.set(user.email, user);
    return user;
}

async function updateUserById(id, updateFields) {
    if (isMongoConnected()) {
        return await User.findByIdAndUpdate(id, updateFields, { returnDocument: "after" }).select("-password");
    }
    const user = await findUserById(id);
    if (!user) return null;
    const fields = updateFields.$set ? { ...updateFields, ...updateFields.$set } : { ...updateFields };
    delete fields.$set;
    Object.assign(user, fields);
    if (user.save) await user.save();
    return user;
}

async function deleteUserById(id) {
    if (isMongoConnected()) {
        return await User.findByIdAndDelete(id);
    }
    for (const [email, u] of inMemoryUsers.entries()) {
        if (String(u._id) === String(id) || String(u.id) === String(id)) {
            inMemoryUsers.delete(email);
            return u;
        }
    }
    return null;
}

// POST /api/auth/register
router.post("/register", async (req, res) => {
    try {
        const { email, password, name } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                error: "Please provide both email and password",
                message: "Please provide both email and password",
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                error: "Password must be at least 6 characters long",
                message: "Password must be at least 6 characters long",
            });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const existingUser = await findUserByEmail(normalizedEmail);
        if (existingUser) {
            return res.status(400).json({
                error: "User already exists with this email",
                message: "User already exists with this email",
            });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await createUser({
            email: normalizedEmail,
            password: hashedPassword,
            name: name || normalizedEmail.split("@")[0],
            streak: 0,
            lastStreakDate: null,
            amCompleted: false,
            pmCompleted: false,
            createdAt: new Date(),
        });

        const token = jwt.sign(
            { id: newUser._id, email: newUser.email },
            process.env.JWT_SECRET || "defaultsecret",
            { expiresIn: "7d" }
        );

        return res.status(201).json({
            message: "User registered successfully",
            token,
            email: newUser.email,
            streak: newUser.streak,
            lastStreakDate: newUser.lastStreakDate,
            amCompleted: newUser.amCompleted,
            pmCompleted: newUser.pmCompleted,
            vanity: newUser.vanity || [],
            lifestyleLogs: newUser.lifestyleLogs || [],
            progressPhotos: newUser.progressPhotos || { baseline: "", current: "" },
            user: {
                id: newUser._id,
                email: newUser.email,
                name: newUser.name,
                streak: newUser.streak,
                lastStreakDate: newUser.lastStreakDate,
                amCompleted: newUser.amCompleted,
                pmCompleted: newUser.pmCompleted,
                vanity: newUser.vanity || [],
                lifestyleLogs: newUser.lifestyleLogs || [],
                progressPhotos: newUser.progressPhotos || { baseline: "", current: "" },
            },
        });
    } catch (error) {
        console.error("Register Error:", error);
        return res.status(500).json({
            error: "Server error during registration",
            message: error.message,
        });
    }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                error: "Please provide email and password",
                message: "Please provide email and password",
            });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const user = await findUserByEmail(normalizedEmail);
        if (!user) {
            return res.status(400).json({
                error: "Invalid email or password",
                message: "Invalid email or password",
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({
                error: "Invalid email or password",
                message: "Invalid email or password",
            });
        }

        const token = jwt.sign(
            { id: user._id, email: user.email },
            process.env.JWT_SECRET || "defaultsecret",
            { expiresIn: "7d" }
        );

        return res.status(200).json({
            message: "Login successful",
            token,
            email: user.email,
            streak: user.streak,
            lastStreakDate: user.lastStreakDate,
            amCompleted: user.amCompleted,
            pmCompleted: user.pmCompleted,
            vanity: user.vanity || [],
            lifestyleLogs: user.lifestyleLogs || [],
            progressPhotos: user.progressPhotos || { baseline: "", current: "" },
            user: {
                id: user._id,
                email: user.email,
                name: user.name,
                streak: user.streak,
                lastStreakDate: user.lastStreakDate,
                amCompleted: user.amCompleted,
                pmCompleted: user.pmCompleted,
                vanity: user.vanity || [],
                lifestyleLogs: user.lifestyleLogs || [],
                progressPhotos: user.progressPhotos || { baseline: "", current: "" },
            },
        });
    } catch (error) {
        console.error("Login Error:", error);
        return res.status(500).json({
            error: "Server error during login",
            message: error.message,
        });
    }
});

// POST /api/auth/google
router.post("/google", async (req, res) => {
    try {
        const { credential } = req.body;

        if (!credential) {
            return res.status(400).json({
                error: "Google credential is required",
                message: "Please provide Google credential token",
            });
        }

        let payload;
        try {
            const ticket = await googleClient.verifyIdToken({
                idToken: credential,
                audience: GOOGLE_CLIENT_ID,
            });
            payload = ticket.getPayload();
        } catch (verifyError) {
            // Support mock tokens during testing if applicable
            if (process.env.NODE_ENV === "test" && credential.includes(".")) {
                try {
                    const decoded = jwt.decode(credential);
                    if (decoded && (decoded.email || decoded.sub)) {
                        payload = decoded;
                    }
                } catch (_) {}
            }
            if (!payload) {
                console.error("Google token verification error:", verifyError);
                return res.status(401).json({
                    error: "Invalid Google credential",
                    message: verifyError.message || "Google token verification failed",
                });
            }
        }

        const googleId = payload.sub;
        const email = payload.email ? payload.email.toLowerCase().trim() : null;
        const name = payload.name || (email ? email.split("@")[0] : "Google User");
        const picture = payload.picture || "";

        if (!email) {
            return res.status(400).json({
                error: "Google account missing email",
                message: "Google account does not provide an email address",
            });
        }

        let user = null;
        if (isMongoConnected()) {
            user = await User.findOne({ $or: [{ googleId }, { email }] });
        } else {
            for (const u of inMemoryUsers.values()) {
                if (u.googleId === googleId || u.email === email) {
                    user = u;
                    break;
                }
            }
        }

        if (user) {
            // User exists: if user exists without googleId, link it
            let hasUpdates = false;
            if (!user.googleId) {
                user.googleId = googleId;
                hasUpdates = true;
            }
            if (!user.picture && picture) {
                user.picture = picture;
                hasUpdates = true;
            }
            if (!user.name && name) {
                user.name = name;
                hasUpdates = true;
            }

            if (hasUpdates) {
                if (isMongoConnected()) {
                    user = await User.findByIdAndUpdate(
                        user._id,
                        { googleId: user.googleId, picture: user.picture, name: user.name },
                        { returnDocument: "after" }
                    );
                } else if (user.save) {
                    await user.save();
                }
            }
        } else {
            // New user registration via Google
            user = await createUser({
                email,
                googleId,
                picture,
                name,
                streak: 0,
                lastStreakDate: null,
                amCompleted: false,
                pmCompleted: false,
                createdAt: new Date(),
            });
        }

        const token = jwt.sign(
            { id: user._id, email: user.email },
            process.env.JWT_SECRET || "defaultsecret",
            { expiresIn: "7d" }
        );

        const userProfile = {
            id: user._id,
            _id: user._id,
            email: user.email,
            name: user.name,
            picture: user.picture || "",
            googleId: user.googleId,
            streak: user.streak || 0,
            lastStreakDate: user.lastStreakDate || null,
            amCompleted: !!user.amCompleted,
            pmCompleted: !!user.pmCompleted,
            vanity: user.vanity || [],
            lifestyleLogs: user.lifestyleLogs || [],
            progressPhotos: user.progressPhotos || { baseline: "", current: "" },
        };

        return res.status(200).json({
            message: "Google sign-in successful",
            token,
            user: userProfile,
            email: user.email,
            streak: user.streak || 0,
            lastStreakDate: user.lastStreakDate || null,
            amCompleted: !!user.amCompleted,
            pmCompleted: !!user.pmCompleted,
            vanity: user.vanity || [],
            lifestyleLogs: user.lifestyleLogs || [],
            progressPhotos: user.progressPhotos || { baseline: "", current: "" },
        });
    } catch (error) {
        console.error("Google Auth Route Error:", error);
        return res.status(500).json({
            error: "Server error during Google authentication",
            message: error.message,
        });
    }
});

// Authentication Middleware
function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "No token provided", message: "No token provided" });
    }
    const token = authHeader.split(" ")[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "defaultsecret");
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ error: "Invalid token", message: "Invalid or expired token" });
    }
}

// GET /api/auth/profile (Get full user profile including vanity, lifestyleLogs, progressPhotos, streak)
router.get("/profile", authenticateToken, async (req, res) => {
    try {
        const user = await findUserById(req.user.id);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        const cleanUser = { ...user };
        if (cleanUser.toObject) cleanUser = user.toObject();
        delete cleanUser.password;

        return res.status(200).json({
            id: user._id,
            email: user.email,
            name: user.name,
            streak: user.streak || 0,
            lastStreakDate: user.lastStreakDate || null,
            amCompleted: !!user.amCompleted,
            pmCompleted: !!user.pmCompleted,
            vanity: user.vanity || [],
            lifestyleLogs: user.lifestyleLogs || [],
            progressPhotos: user.progressPhotos || { baseline: "", current: "" },
            routineHistory: user.routineHistory || [],
            user: cleanUser,
        });
    } catch (error) {
        return res.status(500).json({ error: "Failed to retrieve profile", message: error.message });
    }
});

// GET /api/auth/me (Get profile and streak data for logged in user)
router.get("/me", authenticateToken, async (req, res) => {
    try {
        const user = await findUserById(req.user.id);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        const cleanUser = { ...user };
        if (cleanUser.toObject) cleanUser = user.toObject();
        delete cleanUser.password;

        return res.status(200).json({
            id: user._id,
            email: user.email,
            name: user.name,
            streak: user.streak || 0,
            lastStreakDate: user.lastStreakDate || null,
            amCompleted: !!user.amCompleted,
            pmCompleted: !!user.pmCompleted,
            vanity: user.vanity || [],
            lifestyleLogs: user.lifestyleLogs || [],
            progressPhotos: user.progressPhotos || { baseline: "", current: "" },
            routineHistory: user.routineHistory || [],
            user: cleanUser,
        });
    } catch (error) {
        return res.status(500).json({ error: "Failed to retrieve user info", message: error.message });
    }
});

// PUT /api/auth/sync (Hardened idempotent cloud sync with validation & caps)
router.put("/sync", authenticateToken, async (req, res) => {
    try {
        if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
            return res.status(400).json({ error: "Invalid sync payload" });
        }

        const {
            vanity,
            lifestyleLogs,
            progressPhotos,
            routineHistory,
            streak,
            lastStreakDate,
            amCompleted,
            pmCompleted,
            syncTimestamp
        } = req.body;

        if (vanity !== undefined && !Array.isArray(vanity)) {
            return res.status(400).json({ error: "Field 'vanity' must be an array" });
        }
        if (lifestyleLogs !== undefined && !Array.isArray(lifestyleLogs)) {
            return res.status(400).json({ error: "Field 'lifestyleLogs' must be an array" });
        }
        if (routineHistory !== undefined && !Array.isArray(routineHistory)) {
            return res.status(400).json({ error: "Field 'routineHistory' must be an array" });
        }
        if (progressPhotos !== undefined && (typeof progressPhotos !== "object" || progressPhotos === null || Array.isArray(progressPhotos))) {
            return res.status(400).json({ error: "Field 'progressPhotos' must be an object" });
        }

        const existingUser = await findUserById(req.user.id);
        if (!existingUser) {
            return res.status(404).json({ error: "User not found" });
        }

        // Last-write-wins timestamp guard for concurrent devices
        const incomingTs = syncTimestamp ? new Date(syncTimestamp).getTime() : null;
        const currentSyncedTs = existingUser.lastSyncedAt ? new Date(existingUser.lastSyncedAt).getTime() : 0;
        if (incomingTs && !Number.isNaN(incomingTs) && currentSyncedTs && incomingTs < currentSyncedTs) {
            const cleanExisting = existingUser.toObject ? existingUser.toObject() : { ...existingUser };
            delete cleanExisting.password;
            return res.status(200).json({
                ok: true,
                staleIgnored: true,
                syncedAt: new Date(currentSyncedTs).toISOString(),
                message: "Server holds a newer sync state",
                vanity: existingUser.vanity || [],
                lifestyleLogs: existingUser.lifestyleLogs || [],
                progressPhotos: existingUser.progressPhotos || { baseline: "", current: "" },
                routineHistory: existingUser.routineHistory || [],
                streak: existingUser.streak,
                lastStreakDate: existingUser.lastStreakDate,
                amCompleted: existingUser.amCompleted,
                pmCompleted: existingUser.pmCompleted,
                user: cleanExisting
            });
        }

        const updateFields = {};
        const clampStr = (val, maxLen = 160) => String(val ?? "").trim().slice(0, maxLen);

        if (Array.isArray(vanity)) {
            if (vanity.length > 100) {
                return res.status(400).json({ error: "Vanity shelf exceeds maximum limit of 100 items" });
            }
            updateFields.vanity = vanity
                .filter(item => item && typeof item === "object")
                .slice(0, 50)
                .map(item => {
                    const paoRaw = Number(item.pao ?? item.paoMonths ?? 6);
                    return {
                        name: clampStr(item.name, 140),
                        category: clampStr(item.category, 60),
                        pao: Number.isFinite(paoRaw) && paoRaw > 0 && paoRaw <= 60 ? paoRaw : 6,
                        dateOpened: clampStr(item.dateOpened, 32)
                    };
                });
        }

        if (Array.isArray(lifestyleLogs)) {
            if (lifestyleLogs.length > 180) {
                return res.status(400).json({ error: "Lifestyle logs exceed maximum limit of 180 entries" });
            }
            updateFields.lifestyleLogs = lifestyleLogs
                .filter(log => log && typeof log === "object")
                .slice(-90)
                .map(log => {
                    const triggersRaw = Array.isArray(log.triggers)
                        ? log.triggers
                        : (Array.isArray(log.dietTriggers) ? log.dietTriggers : []);
                    return {
                        date: clampStr(log.date, 32),
                        sleep: clampStr(log.sleep, 32),
                        stress: clampStr(log.stress, 32),
                        triggers: triggersRaw.slice(0, 8).map(t => clampStr(t, 40)),
                        feel: clampStr(log.feel || log.skinFeel, 40)
                    };
                });
        }

        if (progressPhotos && typeof progressPhotos === "object") {
            const baseline = progressPhotos.baseline !== undefined ? String(progressPhotos.baseline) : (existingUser.progressPhotos?.baseline || "");
            const current = progressPhotos.current !== undefined ? String(progressPhotos.current) : (existingUser.progressPhotos?.current || "");
            if (baseline.length > 3_500_000 || current.length > 3_500_000) {
                return res.status(400).json({ error: "Progress photo payload exceeds allowed size" });
            }
            updateFields.progressPhotos = { baseline, current };
        }

        if (Array.isArray(routineHistory)) {
            updateFields.routineHistory = routineHistory
                .filter(snap => snap && typeof snap === "object")
                .slice(0, 8)
                .map(snap => ({
                    id: snap.id || Date.now(),
                    date: clampStr(snap.date, 40),
                    skinType: clampStr(snap.skinType || "combination", 40),
                    concerns: clampStr(snap.concerns || "barrier repair", 80),
                    safetyFiltered: Boolean(snap.safetyFiltered),
                    routine: {
                        am: Array.isArray(snap.routine?.am) ? snap.routine.am.slice(0, 10).map(s => clampStr(s, 200)) : [],
                        pm: Array.isArray(snap.routine?.pm) ? snap.routine.pm.slice(0, 10).map(s => clampStr(s, 200)) : []
                    }
                }));
        }

        if (typeof streak === "number" && Number.isFinite(streak) && streak >= 0 && streak <= 36500) {
            updateFields.streak = Math.floor(streak);
        }
        if (lastStreakDate !== undefined) {
            updateFields.lastStreakDate = lastStreakDate === null ? null : clampStr(lastStreakDate, 32);
        }
        if (typeof amCompleted === "boolean") updateFields.amCompleted = amCompleted;
        if (typeof pmCompleted === "boolean") updateFields.pmCompleted = pmCompleted;

        const syncedAtDate = new Date();
        updateFields.lastSyncedAt = syncedAtDate;

        const updatedUser = await updateUserById(req.user.id, { $set: updateFields });
        if (!updatedUser) {
            return res.status(404).json({ error: "User not found" });
        }

        const cleanUpdated = updatedUser.toObject ? updatedUser.toObject() : { ...updatedUser };
        delete cleanUpdated.password;

        return res.status(200).json({
            ok: true,
            syncedAt: syncedAtDate.toISOString(),
            message: "User profile data synced successfully",
            vanity: updatedUser.vanity || [],
            lifestyleLogs: updatedUser.lifestyleLogs || [],
            progressPhotos: updatedUser.progressPhotos || { baseline: "", current: "" },
            routineHistory: updatedUser.routineHistory || [],
            streak: updatedUser.streak,
            lastStreakDate: updatedUser.lastStreakDate,
            amCompleted: updatedUser.amCompleted,
            pmCompleted: updatedUser.pmCompleted,
            user: cleanUpdated,
        });
    } catch (error) {
        console.error("Cloud sync error:", error.message);
        const statusCode = (error.name === "ValidationError" || error.name === "CastError") ? 400 : 500;
        return res.status(statusCode).json({ error: "Failed to sync user data", details: error.message });
    }
});

// PUT /api/auth/streak (Sync streak data with MongoDB Atlas)
router.put("/streak", authenticateToken, async (req, res) => {
    try {
        const { streak, lastStreakDate, amCompleted, pmCompleted } = req.body;
        const updateFields = {};
        if (typeof streak === "number") updateFields.streak = streak;
        if (lastStreakDate !== undefined) updateFields.lastStreakDate = lastStreakDate;
        if (typeof amCompleted === "boolean") updateFields.amCompleted = amCompleted;
        if (typeof pmCompleted === "boolean") updateFields.pmCompleted = pmCompleted;

        const updatedUser = await updateUserById(req.user.id, updateFields);

        if (!updatedUser) {
            return res.status(404).json({ error: "User not found" });
        }

        return res.status(200).json({
            message: "Streak synced successfully",
            streak: updatedUser.streak,
            lastStreakDate: updatedUser.lastStreakDate,
            amCompleted: updatedUser.amCompleted,
            pmCompleted: updatedUser.pmCompleted,
            user: updatedUser,
        });
    } catch (error) {
        return res.status(500).json({ error: "Failed to sync streak", details: error.message });
    }
});

// ============================================================================
// GDPR / PRIVACY COMPLIANCE & USER PROFILE DATA MANAGEMENT ENDPOINTS
// ============================================================================

// PUT /api/auth/change-password
router.put("/change-password", authenticateToken, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword) {
            return res.status(400).json({
                error: "Current password is required",
                message: "Current password is required"
            });
        }

        if (!newPassword || newPassword.length < 6) {
            return res.status(400).json({
                error: "New password must be at least 6 characters long",
                message: "New password must be at least 6 characters long"
            });
        }

        const user = await findUserById(req.user.id);
        if (!user) {
            return res.status(404).json({ error: "User not found", message: "User not found" });
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({
                error: "Current password is incorrect",
                message: "Current password is incorrect"
            });
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        if (user.save) {
            await user.save();
        }

        return res.status(200).json({ message: "Password updated successfully" });
    } catch (error) {
        console.error("Change Password Error:", error);
        return res.status(500).json({
            error: "Failed to update password",
            message: error.message
        });
    }
});

// DELETE /api/auth/progress-photos
router.delete("/progress-photos", authenticateToken, async (req, res) => {
    try {
        const updatedUser = await updateUserById(
            req.user.id,
            { $set: { progressPhotos: { baseline: "", current: "" } } }
        );

        if (!updatedUser) {
            return res.status(404).json({ error: "User not found", message: "User not found" });
        }

        return res.status(200).json({ message: "Progress photos deleted from cloud storage" });
    } catch (error) {
        console.error("Delete Progress Photos Error:", error);
        return res.status(500).json({
            error: "Failed to delete progress photos",
            message: error.message
        });
    }
});

// GET /api/auth/export-data
router.get("/export-data", authenticateToken, async (req, res) => {
    try {
        const user = await findUserById(req.user.id);
        if (!user) {
            return res.status(404).json({ error: "User not found", message: "User not found" });
        }

        const exportData = {
            exportMetadata: {
                appName: "SkinCare AI",
                compliance: "GDPR Article 20 - Right to Data Portability",
                exportedAt: new Date().toISOString()
            },
            profile: {
                id: user._id,
                name: user.name || "",
                email: user.email,
                createdAt: user.createdAt,
                memberSince: user.createdAt
            },
            routineHistory: {
                streak: user.streak || 0,
                lastStreakDate: user.lastStreakDate || null,
                amCompleted: !!user.amCompleted,
                pmCompleted: !!user.pmCompleted,
                reminderEnabled: !!user.reminderEnabled,
                reminderTime: user.reminderTime || "09:00"
            },
            vanityShelf: user.vanity || [],
            lifestyleLogs: user.lifestyleLogs || [],
            progressPhotos: {
                baseline: user.progressPhotos?.baseline || "",
                current: user.progressPhotos?.current || ""
            }
        };

        res.setHeader("Content-Disposition", 'attachment; filename="skincare-ai-user-data.json"');
        res.setHeader("Content-Type", "application/json");
        return res.status(200).send(JSON.stringify(exportData, null, 2));
    } catch (error) {
        console.error("Export Data Error:", error);
        return res.status(500).json({
            error: "Failed to export data",
            message: error.message
        });
    }
});

// DELETE /api/auth/account
router.delete("/account", authenticateToken, async (req, res) => {
    try {
        const { confirmation } = req.body || {};
        if (confirmation && confirmation !== "DELETE") {
            return res.status(400).json({
                error: "Invalid confirmation. Type DELETE to confirm.",
                message: "Invalid confirmation code"
            });
        }

        const deletedUser = await deleteUserById(req.user.id);
        if (!deletedUser) {
            return res.status(404).json({ error: "User not found", message: "User not found" });
        }

        return res.status(200).json({ message: "Account and all associated clinical data permanently deleted" });
    } catch (error) {
        console.error("Delete Account Error:", error);
        return res.status(500).json({
            error: "Failed to delete account",
            message: error.message
        });
    }
});

router.authenticateToken = authenticateToken;
router.findUserById = findUserById;
module.exports = router;
