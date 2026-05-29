import mongoose from 'mongoose';

const siteSettingSchema = new mongoose.Schema({
  siteName: { type: String, default: '人物传记' },
  logo: { type: String, default: '' },
  banner: { type: String, default: '' },
  aboutUs: { type: String, default: '' },
  editorNote: { type: String, default: '' },
  contact: { type: String, default: '' },
  socialLinks: [{
    platform: String,
    url: String,
  }],
  seo: {
    title: { type: String, default: '' },
    keywords: { type: String, default: '' },
    description: { type: String, default: '' },
  },
}, { timestamps: true });

export default mongoose.model('SiteSetting', siteSettingSchema);
