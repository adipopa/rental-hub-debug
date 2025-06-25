// Fișier: src/models/Review.ts (VERSIUNE FINALĂ CU RATING DUAL)

import { Schema, model, models, Types } from 'mongoose';

const ReviewSchema = new Schema({
  // --- INFORMAȚII LEGATE DE TRANZACȚIE ---
  item: { 
    type: Types.ObjectId, 
    ref: 'Item', 
    required: true 
  },
  booking: { 
    type: Types.ObjectId, 
    ref: 'Booking', 
    required: true, 
    unique: true // Asigură că o rezervare poate avea un singur set de review-uri
  },

  // --- PERSOANELE IMPLICATE ---
  reviewer: { 
    type: Types.ObjectId, 
    ref: 'User', 
    required: true 
  }, // Cine lasă review-ul
  reviewee: { 
    type: Types.ObjectId, 
    ref: 'User', 
    required: true 
  }, // Cine primește review-ul
  roleOfReviewer: {
    type: String,
    enum: ['renter', 'owner'], // Rolul celui care lasă review-ul
    required: true
  },

  // --- REVIEW-UL PROPRIU-ZIS ---
  // Rating pentru Produs (lăsat de chiriaș)
  itemRating: { 
    type: Number, 
    min: 1, 
    max: 5,
    // Obligatoriu doar dacă cel care lasă review-ul este chiriașul
    required: function(this: any) { return this.roleOfReviewer === 'renter'; } 
  },
  itemComment: { 
    type: String,
    // Obligatoriu doar dacă cel care lasă review-ul este chiriașul
    required: function(this: any) { return this.roleOfReviewer === 'renter'; } 
  },

  // Rating pentru Comunicare/Persoană (poate fi lăsat de ambele părți)
  communicationRating: { 
    type: Number, 
    required: true, 
    min: 1, 
    max: 5 
  },
  communicationComment: { 
    type: String 
  },

}, { timestamps: true });

// Prevenim crearea de review-uri duplicate (aceeași persoană, aceeași rezervare)
ReviewSchema.index({ booking: 1, reviewer: 1 }, { unique: true });

const Review = models.Review || model('Review', ReviewSchema);

export default Review;