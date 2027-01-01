# Database Documentation

## Database: MongoDB (via Mongoose 9.0.0)

Connection: `src/config/db.js` — `mongoose.connect(env.mongoUri)` with `strictQuery: true`, `autoIndex: !isProd`, 10s server selection timeout. Default dev URI: `mongodb://127.0.0.1:27017/poojan`.

## Model Inventory (~30 models)

### Core Domain

#### User (`src/models/User.js`)
Fields: username (unique, 3-24 alphanumeric/underscore), firstName, lastName, email (unique), mobile (sparse index), address, avatarUrl, role(USER immutable), status(ACTIVE/INACTIVE, index), isEmailVerified (index, default false), passwordHash(select:false), emailOtpHash/select:false, emailOtpExpiresAt, emailOtpAttempts, emailOtpLastSentAt, resetPasswordTokenHash, resetPasswordExpiresAt, deletedAt (index, soft delete). Indexes: email unique, username unique, mobile sparse, status, deletedAt+createdAt. Timestamps. toJSON strips secrets.

#### Admin (`src/models/Admin.js`)
Fields: username (unique), fullName, email (unique), mobile, title, role(ADMIN immutable), status(ACTIVE/INACTIVE), passwordHash(select:false), resetPasswordTokenHash, resetPasswordExpiresAt. Timestamps.

#### Booking (`src/models/Booking.js`)
Fields: bookingId (unique, index), userId(ref User, index), userName, pujaId(ref Puja, index), pujaSlug, pujaName, packageId, packageName, pujaMode(ONLINE/OFFLINE, index), pujaModeLabel, preferredDate (YYYY-MM-DD, index), preferredTime(Morning/Afternoon/Evening), devoteeDetails(fullName, mobile, whatsapp, email, gotra, city, state, country, devoteeCount, locationPreference, priestPreference, specialRequirements), onlineDetails(meetingLink, streamingPlatform, instructions, onlineStatus), offlineDetails(locationDetails, attendanceStatus, physicalInstructions), status(PENDING_PAYMENT...CANCELLED, default PENDING, index), assignedPanditId(ref Pandit, index), confirmedDate, confirmedTime, baseAmount, arrangementFee, taxAmount, amount, paymentStatus(PENDING/PAID/FAILED/CANCELLED/REFUNDED/PAYMENT_DUE, index), paymentMethod, latestOrderId (index), latestPaymentRef, paymentVerifiedAt, customerRemarks, internalNotes(select:false), timeline array. Indexes: pujaId+pujaMode+preferredDate+status, assignedPanditId+confirmedDate+confirmedTime. toJSON exposes assignedPandit when populated.

#### Puja (`src/models/Puja.js`)
Fields: slug (unique), name, sanskritName, categoryId(ref Category, index), category (denormalized, index), shortDescription, intro, image, imageAlt, startingPrice (index), duration, popularity (0-100, index), featured (index), location, recommendedDays, muhuratNote, about[], significance, whyPerformed[], whoShouldConsider[], traditionalBenefits[], vidigaSteps[], samagri[], includedInBooking[], packages[packageSchema(id, name, subtitle, price, pandits, duration, samagriIncluded, includes[], recommended)], faqs[], reviews[], relatedSlugs[], modeConfig(onlineEnabled, offlineEnabled, onlinePrice, offlinePrice, onlineCapacity, offlineCapacity, offlineLocation, onlineInstructions, availableTimeSlots[]), seo(pujaSeoSchema: metaTitle/description, focusKeyword, secondaryKeywords, canonicalUrl, og/*, twitter/*, schemaType, noIndex, noFollow), isActive (index). Text index: name, shortDescription, sanskritName.

#### Category (`src/models/Category.js`)
Fields: slug (unique), name (unique), sanskritName, shortDescription, overview, image, imageAlt, iconKey (default 'flame'), keyDeities (default 'Lord Mahakaleshwar'), isActive (index). Timestamps.

#### Pandit (`src/models/Pandit.js`)
Fields: name, avatarUrl (required), experienceYears (1-80), specialization[] (required, non-empty), languages[] (required, non-empty), mobile, address, availability(AVAILABLE/BUSY/ON_LEAVE, index), status(ACTIVE/INACTIVE, index), bio. Timestamps.

#### GalleryItem (`src/models/GalleryItem.js`)
Fields: mediaType(IMAGE/VIDEO, index), title, url, description, altText, thumbnailUrl, videoProvider(YOUTUBE/VIMEO/DIRECT/null), embedUrl, category(ref GalleryCategory, index), isActive (index), isFeatured (index), displayOrder (index), createdBy(ref Admin), updatedBy(ref Admin). Indexes: isActive+displayOrder+createdAt, category+isActive+displayOrder, mediaType+isActive+displayOrder, isFeatured+isActive+displayOrder.

#### GalleryCategory (`src/models/GalleryCategory.js`)
Fields: name (unique), slug (unique), description, isActive (index), displayOrder (index). Index: isActive+displayOrder+name.

### Content

#### Blog (`src/models/Blog.js`)
Fields: title, slug (unique), excerpt, content, sections[](heading, content, imageUrl, imageAltText), featuredImage, featuredImageAltText, tags[], category (default 'Vedic Knowledge'), author (default 'Ujjain Puja Editorial'), isFeatured (index), status(DRAFT/PUBLISHED/UNPUBLISHED, index), seo(blogSeoSchema), publishedAt (index), createdBy(ref Admin), updatedBy(ref Admin). Indexes: status+publishedAt, isFeatured+status+publishedAt, tags, text(title/excerpt/tags).

#### BlogComment (`src/models/BlogComment.js`)
Fields: blogId(ref Blog, index), userId(ref User, index), comment (2-2000 chars), status(PENDING/APPROVED/REJECTED, index, default PENDING), approvedAt, approvedBy(ref Admin). Indexes: blogId+status+createdAt, status+createdAt, userId+createdAt.

#### Testimonial (`src/models/Testimonial.js`)
Fields: name, city, state, serviceUsed, rating(1-5), content (15-1000 chars), profileImageUrl, email(select:false), userId(ref User, select:false), adminNote(select:false), status(TESTIMONIAL_STATUSES, default PENDING, index), isFeatured (index), displayOrder, publishedAt (index), moderatedBy(ref Admin, select:false). Index: status+isFeatured+displayOrder+publishedAt.

### Travel

#### LocalTaxiBooking (`src/models/LocalTaxiBooking.js`)
Fields: bookingReference (unique, uppercase, index), userId(ref User, index), serviceType(index), fullName, mobileNumber, email, pickupLocation, destination, travelDate (YYYY-MM-DD regex), travelDateSort (Date, index), pickupTime (HH:mm regex), passengerCount(1-25), numberOfDays(1-30), additionalRequirements, preferredContactMethod, bookingStatus(TRAVEL_BOOKING_STATUSES, index), adminNotes(select:false), statusHistory[](select:false). Indexes: userId+createdAt, bookingStatus+travelDateSort+createdAt, serviceType+bookingStatus+createdAt.

#### LongDistanceCabBooking (`src/models/LongDistanceCabBooking.js`)
Fields: bookingReference (unique, uppercase, index), userId(ref User, index), fullName, mobileNumber, email, pickupCity (index), dropCity (index), pickupAddress, dropAddress, journeyDate (YYYY-MM-DD regex), journeyDateSort (Date, index), pickupTime, returnJourneyRequired, returnDate, returnDateSort, passengerCount(1-25), luggageDetails, cabPreference(CAB_PREFERENCES), additionalRequirements, preferredContactMethod, bookingStatus(index), adminNotes(select:false), statusHistory(select:false). Indexes: userId+createdAt, bookingStatus+journeyDateSort+createdAt, pickupCity+dropCity+bookingStatus.

### Payments & Kundli

#### Payment (`src/models/Payment.js`)
Fields: booking(ref Booking, index), bookingCode (index), user(ref User, index), pujaMode(ONLINE/OFFLINE, index), gateway(cashfree/cash/manual, index), orderId (unique, index), cfOrderId (index), cfPaymentId (sparse, index), paymentSessionId(select:false), transactionReference(index), bankReference, amount, currency(INR), paymentMethod(index), paymentChannel, status(PENDING/PAID/FAILED/CANCELLED/REFUNDED/PAYMENT_DUE, index), attemptNumber, failureReason, gatewayEnvironment(SANDBOX/PRODUCTION/OFFLINE), gatewayStatus, safeMetadata(Mixed), paidAt, verifiedAt, lastReconciledAt, webhookVerified, webhookEvents[](select:false), cashReceivedBy(ref Admin), cashReceivedByName, cashReceivedAt, cashReceiptNote. Indexes: booking+createdAt, user+createdAt, gateway+status+createdAt, unique paid payment per booking (partial). toJSON strips paymentSessionId, webhookEvents.

#### KundliRequest (`src/models/KundliRequest.js`)
Fields: requestId (unique, index), userId(ref User, index), firstName, lastName, dateOfBirth (YYYY-MM-DD regex), dateOfBirthSort (Date, index), birthTime (HH:mm regex), birthTimePeriod(AM/PM), placeOfBirth, additionalQuestion, amount, currency(INR), paymentStatus(PENDING/PAID/FAILED/CANCELLED/REFUNDED, index), requestStatus(PENDING_PAYMENT/NEW/PROCESSING/COMPLETED/DELIVERED/CANCELLED, index), paymentOrderId (index), cfOrderId, cfPaymentId, paymentReference (index), paymentMethod, paymentChannel, bankReference, gatewayEnvironment(SANDBOX/PRODUCTION), lastFailureReason, paidAt, paymentVerifiedAt, paymentAttempts[](orderId, cfOrderId, cfPaymentId, paymentSessionId(select:false), amount, currency, status, attemptNumber, paymentChannel, bankReference, gatewayStatus, failureReason, safeMetadata, paidAt, verifiedAt, createdAt), webhookEvents[](select:false), adminNotes(select:false), assignedAdmin(ref Admin), assignedAdminName, deliveryMessage, deliveryUrl, processingAt, completedAt, deliveredAt, statusHistory[]. Indexes: userId+createdAt, requestStatus+paymentStatus+createdAt, paymentAttempts.orderId. toJSON strips webhookEvents, dateOfBirthSort, paymentSessionId.

#### KundliServiceSetting (`src/models/KundliServiceSetting.js`)
Fields: key (unique, default 'kundli_service'), enabled, priceInr(1-100000, default 500), currency(INR), heroHeading, heroSubheading, heroDescription, ctaText, expectedDeliveryMessage, supportPhone, supportEmail, serviceDescription, updatedBy(ref Admin). Static `getOrCreateKundliSettings()` creates default if missing. Default price ₹500.

### Platform & SEO

#### HomepageSettings (`src/models/HomepageSettings.js`)
Fields: key (unique), hero(enabled, eyebrow, heading, subheading, description, backgroundImage, primaryCtaText, primaryCtaLink, secondaryCtaText, secondaryCtaLink), featuredServices(enabled, heading, description, maxItems, selectedItems[]), services(enabled, heading, description, pujaLimit, showKundli, showLocalTaxi, showLongDistanceCab, displayOrder[]), blogs(enabled, heading, description, count, mode), testimonials(enabled, heading, description, count, displayStyle), whyChooseUs(enabled, heading, description, items[whyChooseItemSchema(id, icon, title, description, order)]), howItWorks(enabled, heading, description, steps[howItWorksStepSchema(id, stepNumber, title, description, order)]), updatedBy(ref Admin). Defaults from homepageRules.js.

#### Setting (`src/models/Setting.js`)
Fields: key (unique, default 'platform'), platformName (default 'Ujjain Puja'), supportPhone, supportEmail (default 'support@ujjayini-pooja.sosapient.in'), taxRatePercent (0-28, default 5), arrangementFeeInr (default 199), maintenanceMode, allowNewRegistrations, announcementBanner.

#### SeoSetting (`src/models/SeoSetting.js`)
Fields: key (unique, immutable, default 'default'), siteName, siteUrl, defaultTitleSuffix, defaultDescription, defaultOgImage, twitterHandle, locale (default 'en_IN'), contactPhone, contactEmail, verifiedStreetAddress, verifiedPostalCode, serviceAreas[] (default ['Ujjain','Indore','Nalkheda','Omkareshwar']), robotsTxtExtra, llmsTxtIntro, logoUrl, defaultTitleTemplate, gscPropertyUrl, bingSiteUrl, automation(autoSyncEnabled, autoSitemapEnabled, autoAeoGeoEnabled, autoSubmitOnPublish, autoAuditEnabled, jobBatchSize, maxJobRetries), lastSitemapGeneratedAt, lastFullSyncAt, lastFullAuditAt, lastIndexingSubmittedAt, lastBuildSyncAt, lastLlmsSyncAt, pageOverrides[pageSeoOverrideSchema(path, label, metaTitle, metaDescription, focusKeyword, secondaryKeywords, canonicalUrl, og/*, twitter/*, schemaType, noIndex, noFollow)], updatedBy(ref Admin).

#### SeoAudit (`src/models/SeoAudit.js`)
Fields: scope(FULL/SINGLE/SELECTED), targetPaths[], summary(urlsChecked, criticalCount, highCount, mediumCount, lowCount, duplicateTitlesCount, duplicateDescriptionsCount, missingCanonicalsCount, missingAltTextCount, missingSchemaCount), issues[auditIssueSchema(url, path, code, severity CRITICAL/HIGH/MEDIUM/LOW, message, suggestedFix, status OPEN/RESOLVED)], initiatedBy(ADMIN/AUTOMATIC/BUILD_SYSTEM), adminId(ref Admin), completedAt. Index: createdAt.

### Notifications & Enquiries

#### Notification (`src/models/Notification.js`)
Fields: recipientRole(USER/ADMIN, index), recipientId (index), title, message, bookingId, read (index, default false). Index: recipientRole+recipientId+createdAt.

#### ContactEnquiry (`src/models/ContactEnquiry.js`)
Fields: name, email, phone, subject, message (max 2000), status(NEW/IN_PROGRESS/RESOLVED, index). Timestamps.

#### CustomerQuery (`src/models/CustomerQuery.js`)
Fields: referenceId (unique, index), fullName, email, mobile, query (max 2000), additionalDetails, status(PENDING/IN_PROGRESS/RESOLVED/CLOSED, index), internalRemarks(select:false), sessionId (index), ownerUserId(ref User), source(CHATBOT_FALLBACK/CONTACT_FORM). Index: createdAt.

### Chat / AI

#### ChatSession (`src/models/ChatSession.js`)
Fields: sessionId (unique, index), ownerUserId(ref User, index), ownerTokenHash(select:false), lastInteractionId(select:false), lastTopicSlug, languageHint(en/hi/hinglish/auto), metadata(userAgent, entryPath), messageCount, lastActivityAt (index). toJSON strips ownerTokenHash, lastInteractionId.

#### ChatMessage (`src/models/ChatMessage.js`)
Fields: sessionId (index), sender(USER/ASSISTANT), content (max 8000), sources[sourceReferenceSchema(sourceType, sourceId, title, slug, href, score, sourceUpdatedAt)], confidence(0-1), isFallback, searchEngine(atlas_vector_search/cosine_fallback/none), provider, model. Index: sessionId+createdAt.

#### ChatKnowledge (`src/models/ChatKnowledge.js`)
Fields: sourceType(PUJA/CATEGORY/PANDIT/FAQ/SETTING/POLICY, index), sourceId (index), sourceUpdatedAt, contentHash (SHA-256), title, slug, href, content (max 12000), embedding[] (Number), embeddingModel, embeddingDimensions, metadata(Mixed), isActive (index), syncStatus(INDEXED/PENDING/FAILED, index), syncError, lastIndexedAt. Index: sourceType+sourceId unique. toJSON strips embedding.

#### ChatbotSettings (`src/models/ChatbotSettings.js`)
Fields: key (unique), enabled, assistantName, welcomeMessage, fallbackMessage, contactNumber, whatsappNumber, supportEmail, suggestedQuestions[], businessInfo, publicFaqs[](question, answer, category), allowGeneralKnowledge, minRelevanceScore, maxContextDocs, maxHistoryMessages, syncMeta(lastFullSyncAt, lastSyncStatus IDLE/RUNNING/COMPLETED/PARTIAL/FAILED, lastSyncSummary).

### SEO/Ops

#### WebsiteUrl, WebsiteChangeLog, SlugRedirect, IndexingJob, IndexingHistory
Referenced in models directory; used for SEO change tracking, redirect lookup, and indexing job management.

## Relationship Overview

- User 1:N Booking (userId)
- User :N KundliRequest (userId)
- User :N LocalTaxiBooking / LongDistanceCabBooking (userId)
- User :N Payment (user)
- Booking 1:N Payment (booking)
- Booking N:1 Puja (pujaId)
- Booking N:1 Pandit (assignedPanditId)
- Puja N:1 Category (categoryId)
- GalleryItem N:1 GalleryCategory (category)
- BlogComment N:1 Blog (blogId), N:1 User (userId)
- Testimonial N:1 User (userId, optional)
- ChatSession N:1 User (ownerUserId, optional)
- ChatMessage N:1 ChatSession (sessionId)
- HomepageSettings / SeoSetting / KundliServiceSetting / ChatbotSettings / Setting — singleton config (key unique)

## Indexing Notes

- `autoIndex: false` in production — indexes must be created via migration/seeding.
- Soft deletes: User uses `deletedAt`; queries filter `deletedAt: null`.
- Sensitive fields use `select: false` (passwordHash, OTP fields, internalNotes, adminNotes, webhookEvents, embeddings).
- Partial unique index: one PAID payment per booking.

## Verified Observations

- All models use `timestamps: true` and `toJSON` transform stripping `__v` and secrets.
- Denormalized fields (category on Puja, userName on Booking) duplicate data for read performance.
- No SQL — MongoDB document store throughout.
- Seed utilities: `seed.js`, `seedContent.js`, `seedContentData.json`.
