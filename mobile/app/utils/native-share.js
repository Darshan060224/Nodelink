/**
 * Native Share Sheet Integration
 * Provides native sharing capabilities for messages, media, and contacts
 */

import * as Sharing from 'expo-sharing';
import { Platform, Alert } from 'react-native';
import * as FileSystem from 'expo-file-system';
import hapticFeedback from './haptic-feedback';

class NativeShareManager {
  constructor() {
    this.initialize();
  }

  async initialize() {
    try {
      this.isAvailable = await Sharing.isAvailableAsync();
      console.log('Native sharing available:', this.isAvailable);
    } catch (error) {
      console.warn('Share initialization failed:', error);
      this.isAvailable = false;
    }
  }

  async shareText(text, options = {}) {
    try {
      await hapticFeedback.light();
      
      if (!this.isAvailable) {
        Alert.alert('Sharing not available', 'Sharing is not supported on this device');
        return false;
      }

      const shareOptions = {
        mimeType: 'text/plain',
        dialogTitle: options.title || 'Share Text',
        UTI: 'public.text',
        ...options
      };

      // Create a temporary text file for sharing
      const fileName = `shared_text_${Date.now()}.txt`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;
      
      await FileSystem.writeAsStringAsync(fileUri, text);
      await Sharing.shareAsync(fileUri, shareOptions);
      
      // Clean up the temporary file
      setTimeout(async () => {
        try {
          await FileSystem.deleteAsync(fileUri);
        } catch (error) {
          console.warn('Failed to clean up temporary file:', error);
        }
      }, 5000);

      await hapticFeedback.success();
      return true;
    } catch (error) {
      console.error('Text sharing failed:', error);
      await hapticFeedback.error();
      return false;
    }
  }

  async shareImage(imageUri, options = {}) {
    try {
      await hapticFeedback.light();
      
      if (!this.isAvailable) {
        Alert.alert('Sharing not available', 'Sharing is not supported on this device');
        return false;
      }

      const shareOptions = {
        mimeType: 'image/jpeg',
        dialogTitle: options.title || 'Share Image',
        UTI: 'public.image',
        ...options
      };

      await Sharing.shareAsync(imageUri, shareOptions);
      await hapticFeedback.success();
      return true;
    } catch (error) {
      console.error('Image sharing failed:', error);
      await hapticFeedback.error();
      return false;
    }
  }

  async shareFile(fileUri, mimeType, options = {}) {
    try {
      await hapticFeedback.light();
      
      if (!this.isAvailable) {
        Alert.alert('Sharing not available', 'Sharing is not supported on this device');
        return false;
      }

      const shareOptions = {
        mimeType,
        dialogTitle: options.title || 'Share File',
        ...options
      };

      await Sharing.shareAsync(fileUri, shareOptions);
      await hapticFeedback.success();
      return true;
    } catch (error) {
      console.error('File sharing failed:', error);
      await hapticFeedback.error();
      return false;
    }
  }

  async shareMessage(message, options = {}) {
    try {
      const shareText = `💬 Message from NodeLink Chat:\n\n"${message.text}"\n\n${message.sender ? `- ${message.sender}` : ''}${message.timestamp ? `\n⏰ ${new Date(message.timestamp).toLocaleString()}` : ''}`;
      
      return await this.shareText(shareText, {
        title: 'Share Message',
        ...options
      });
    } catch (error) {
      console.error('Message sharing failed:', error);
      return false;
    }
  }

  async shareContact(contact, options = {}) {
    try {
      const vCard = this.generateVCard(contact);
      const fileName = `contact_${contact.name?.replace(/\s+/g, '_') || 'unknown'}_${Date.now()}.vcf`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;
      
      await FileSystem.writeAsStringAsync(fileUri, vCard);
      
      const result = await this.shareFile(fileUri, 'text/vcard', {
        title: `Share Contact: ${contact.name || 'Unknown'}`,
        ...options
      });
      
      // Clean up the temporary file
      setTimeout(async () => {
        try {
          await FileSystem.deleteAsync(fileUri);
        } catch (error) {
          console.warn('Failed to clean up contact file:', error);
        }
      }, 5000);
      
      return result;
    } catch (error) {
      console.error('Contact sharing failed:', error);
      return false;
    }
  }

  async shareLocation(location, options = {}) {
    try {
      const { latitude, longitude, address } = location;
      const locationText = `📍 Location shared from NodeLink Chat:\n\n${address || `Coordinates: ${latitude}, ${longitude}`}\n\n🗺️ View on Maps: https://maps.google.com/?q=${latitude},${longitude}`;
      
      return await this.shareText(locationText, {
        title: 'Share Location',
        ...options
      });
    } catch (error) {
      console.error('Location sharing failed:', error);
      return false;
    }
  }

  async shareAppInvite(inviteCode, options = {}) {
    try {
      const inviteText = `🚀 Join me on NodeLink Chat!\n\nDownload the app and use invite code: ${inviteCode}\n\n📱 Get NodeLink Chat: [App Store/Play Store Link]`;
      
      return await this.shareText(inviteText, {
        title: 'Invite Friends to NodeLink',
        ...options
      });
    } catch (error) {
      console.error('App invite sharing failed:', error);
      return false;
    }
  }

  async shareChatHistory(messages, chatName, options = {}) {
    try {
      let chatText = `💬 Chat History: ${chatName}\n`;
      chatText += `📅 Exported on ${new Date().toLocaleString()}\n`;
      chatText += '=' * 50 + '\n\n';
      
      messages.forEach((message, index) => {
        const timestamp = message.timestamp ? new Date(message.timestamp).toLocaleString() : '';
        const sender = message.sender || 'Unknown';
        
        chatText += `[${timestamp}] ${sender}:\n${message.text}\n\n`;
      });
      
      chatText += '=' * 50 + '\n';
      chatText += 'Exported from NodeLink Chat\n';
      
      const fileName = `chat_${chatName.replace(/\s+/g, '_')}_${Date.now()}.txt`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;
      
      await FileSystem.writeAsStringAsync(fileUri, chatText);
      
      const result = await this.shareFile(fileUri, 'text/plain', {
        title: `Share Chat: ${chatName}`,
        ...options
      });
      
      // Clean up the temporary file
      setTimeout(async () => {
        try {
          await FileSystem.deleteAsync(fileUri);
        } catch (error) {
          console.warn('Failed to clean up chat history file:', error);
        }
      }, 10000);
      
      return result;
    } catch (error) {
      console.error('Chat history sharing failed:', error);
      return false;
    }
  }

  generateVCard(contact) {
    let vCard = 'BEGIN:VCARD\nVERSION:3.0\n';
    
    if (contact.name) {
      vCard += `FN:${contact.name}\n`;
    }
    
    if (contact.phoneNumbers && contact.phoneNumbers.length > 0) {
      contact.phoneNumbers.forEach(phone => {
        vCard += `TEL:${phone.number}\n`;
      });
    }
    
    if (contact.emails && contact.emails.length > 0) {
      contact.emails.forEach(email => {
        vCard += `EMAIL:${email.email}\n`;
      });
    }
    
    if (contact.company) {
      vCard += `ORG:${contact.company}\n`;
    }
    
    if (contact.note) {
      vCard += `NOTE:${contact.note}\n`;
    }
    
    vCard += 'END:VCARD';
    return vCard;
  }

  // Platform-specific sharing methods
  async shareToSpecificApp(content, appPackage, options = {}) {
    try {
      if (Platform.OS === 'android') {
        // Android-specific sharing to apps like WhatsApp, Telegram, etc.
        // This would require additional native module integration
        console.warn('App-specific sharing not implemented for Android');
        return false;
      } else if (Platform.OS === 'ios') {
        // iOS-specific sharing
        console.warn('App-specific sharing not implemented for iOS');
        return false;
      }
      return false;
    } catch (error) {
      console.error('App-specific sharing failed:', error);
      return false;
    }
  }

  async shareMultipleFiles(files, options = {}) {
    try {
      await hapticFeedback.light();
      
      if (!this.isAvailable) {
        Alert.alert('Sharing not available', 'Sharing is not supported on this device');
        return false;
      }

      // For multiple files, create a zip or share individually
      // This is a simplified version - ideally you'd create a zip file
      const results = [];
      
      for (const file of files) {
        const result = await this.shareFile(file.uri, file.mimeType, {
          title: `Share ${file.name || 'File'}`,
          ...options
        });
        results.push(result);
      }
      
      const allSuccessful = results.every(result => result);
      
      if (allSuccessful) {
        await hapticFeedback.success();
      } else {
        await hapticFeedback.warning();
      }
      
      return allSuccessful;
    } catch (error) {
      console.error('Multiple files sharing failed:', error);
      await hapticFeedback.error();
      return false;
    }
  }
}

// Create singleton instance
const nativeShare = new NativeShareManager();

export default nativeShare;

// Export individual methods for convenience
export const {
  shareText,
  shareImage,
  shareFile,
  shareMessage,
  shareContact,
  shareLocation,
  shareAppInvite,
  shareChatHistory,
  shareToSpecificApp,
  shareMultipleFiles,
} = nativeShare;