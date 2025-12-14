/**
 * Contacts Integration System
 * Provides contact import and friend suggestions functionality
 */

import * as Contacts from 'expo-contacts';
import { Platform, Alert, PermissionsAndroid } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import hapticFeedback from './haptic-feedback';

class ContactsManager {
  constructor() {
    this.hasPermission = false;
    this.contacts = [];
    this.initialize();
  }

  async initialize() {
    try {
      // Check initial permission status
      const { status } = await Contacts.getPermissionsAsync();
      this.hasPermission = status === 'granted';
      console.log('Contacts permission status:', status);
    } catch (error) {
      console.warn('Contacts initialization failed:', error);
      this.hasPermission = false;
    }
  }

  async requestPermission() {
    try {
      await hapticFeedback.light();
      
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
          {
            title: 'Contacts Permission',
            message: 'NodeLink would like to access your contacts to help you find friends.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        
        this.hasPermission = granted === PermissionsAndroid.RESULTS.GRANTED;
      } else {
        const { status } = await Contacts.requestPermissionsAsync();
        this.hasPermission = status === 'granted';
      }
      
      if (this.hasPermission) {
        await hapticFeedback.success();
      } else {
        await hapticFeedback.warning();
      }
      
      return this.hasPermission;
    } catch (error) {
      console.error('Contact permission request failed:', error);
      await hapticFeedback.error();
      return false;
    }
  }

  async getContacts(options = {}) {
    try {
      if (!this.hasPermission) {
        const permissionGranted = await this.requestPermission();
        if (!permissionGranted) {
          Alert.alert(
            'Permission Required',
            'Contact access is needed to import your contacts and suggest friends.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Settings', onPress: () => this.openSettings() }
            ]
          );
          return [];
        }
      }

      await hapticFeedback.light();

      const { data } = await Contacts.getContactsAsync({
        fields: [
          Contacts.Fields.Name,
          Contacts.Fields.PhoneNumbers,
          Contacts.Fields.Emails,
          Contacts.Fields.Image,
          Contacts.Fields.Company,
          Contacts.Fields.Note,
        ],
        sort: Contacts.SortTypes.FirstName,
        ...options
      });

      this.contacts = data;
      await this.cacheContacts(data);
      await hapticFeedback.success();
      
      return data;
    } catch (error) {
      console.error('Failed to get contacts:', error);
      await hapticFeedback.error();
      return [];
    }
  }

  async searchContacts(query, options = {}) {
    try {
      if (!this.hasPermission) {
        return [];
      }

      const allContacts = await this.getContacts(options);
      
      if (!query || query.trim() === '') {
        return allContacts;
      }

      const searchTerm = query.toLowerCase().trim();
      
      return allContacts.filter(contact => {
        // Search in name
        if (contact.name && contact.name.toLowerCase().includes(searchTerm)) {
          return true;
        }
        
        // Search in phone numbers
        if (contact.phoneNumbers) {
          for (const phone of contact.phoneNumbers) {
            if (phone.number && phone.number.includes(searchTerm)) {
              return true;
            }
          }
        }
        
        // Search in emails
        if (contact.emails) {
          for (const email of contact.emails) {
            if (email.email && email.email.toLowerCase().includes(searchTerm)) {
              return true;
            }
          }
        }
        
        // Search in company
        if (contact.company && contact.company.toLowerCase().includes(searchTerm)) {
          return true;
        }
        
        return false;
      });
    } catch (error) {
      console.error('Contact search failed:', error);
      return [];
    }
  }

  async findFriendSuggestions(registeredUsers = []) {
    try {
      const contacts = await this.getContacts();
      const suggestions = [];
      
      for (const contact of contacts) {
        if (!contact.phoneNumbers && !contact.emails) continue;
        
        // Check phone numbers against registered users
        if (contact.phoneNumbers) {
          for (const phone of contact.phoneNumbers) {
            const normalizedPhone = this.normalizePhoneNumber(phone.number);
            const matchedUser = registeredUsers.find(user => 
              this.normalizePhoneNumber(user.phoneNumber) === normalizedPhone
            );
            
            if (matchedUser && !suggestions.find(s => s.userId === matchedUser.id)) {
              suggestions.push({
                contactId: contact.id,
                userId: matchedUser.id,
                name: contact.name || matchedUser.name,
                phoneNumber: phone.number,
                email: contact.emails?.[0]?.email,
                profilePicture: matchedUser.profilePicture,
                mutualContacts: await this.getMutualContacts(contact, registeredUsers),
                matchType: 'phone',
                contact: contact,
                user: matchedUser,
              });
            }
          }
        }
        
        // Check emails against registered users
        if (contact.emails) {
          for (const email of contact.emails) {
            const matchedUser = registeredUsers.find(user => 
              user.email?.toLowerCase() === email.email.toLowerCase()
            );
            
            if (matchedUser && !suggestions.find(s => s.userId === matchedUser.id)) {
              suggestions.push({
                contactId: contact.id,
                userId: matchedUser.id,
                name: contact.name || matchedUser.name,
                phoneNumber: contact.phoneNumbers?.[0]?.number,
                email: email.email,
                profilePicture: matchedUser.profilePicture,
                mutualContacts: await this.getMutualContacts(contact, registeredUsers),
                matchType: 'email',
                contact: contact,
                user: matchedUser,
              });
            }
          }
        }
      }
      
      // Sort by mutual contacts count and match type
      return suggestions.sort((a, b) => {
        if (a.mutualContacts.length !== b.mutualContacts.length) {
          return b.mutualContacts.length - a.mutualContacts.length;
        }
        return a.matchType === 'phone' ? -1 : 1;
      });
    } catch (error) {
      console.error('Friend suggestions failed:', error);
      return [];
    }
  }

  async getMutualContacts(contact, registeredUsers) {
    try {
      // This would require more complex logic to find mutual contacts
      // For now, return empty array
      return [];
    } catch (error) {
      console.error('Mutual contacts lookup failed:', error);
      return [];
    }
  }

  normalizePhoneNumber(phoneNumber) {
    if (!phoneNumber) return '';
    
    // Remove all non-digit characters
    const digitsOnly = phoneNumber.replace(/\D/g, '');
    
    // Handle different country code formats
    if (digitsOnly.length >= 10) {
      return digitsOnly.slice(-10); // Get last 10 digits for comparison
    }
    
    return digitsOnly;
  }

  async inviteContact(contact, inviteMessage = null) {
    try {
      await hapticFeedback.light();
      
      const defaultMessage = `Hey ${contact.name || 'there'}! 👋\n\nI'm using NodeLink Chat and thought you might like it too. It's a great way to stay connected!\n\nDownload it here: [App Store/Play Store Link]`;
      
      const message = inviteMessage || defaultMessage;
      
      // Try to send SMS if phone number is available
      if (contact.phoneNumbers && contact.phoneNumbers.length > 0) {
        const phoneNumber = contact.phoneNumbers[0].number;
        return await this.sendSMSInvite(phoneNumber, message);
      }
      
      // Fallback to email if available
      if (contact.emails && contact.emails.length > 0) {
        const email = contact.emails[0].email;
        return await this.sendEmailInvite(email, message);
      }
      
      // Fallback to generic sharing
      const nativeShare = require('./native-share').default;
      return await nativeShare.shareText(message, {
        title: `Invite ${contact.name || 'Contact'} to NodeLink`
      });
    } catch (error) {
      console.error('Contact invitation failed:', error);
      await hapticFeedback.error();
      return false;
    }
  }

  async sendSMSInvite(phoneNumber, message) {
    try {
      if (Platform.OS === 'ios') {
        // iOS SMS integration
        const { SMS } = require('expo-sms');
        const isAvailable = await SMS.isAvailableAsync();
        
        if (isAvailable) {
          const result = await SMS.sendSMSAsync([phoneNumber], message);
          return result.result === 'sent';
        }
      } else if (Platform.OS === 'android') {
        // Android SMS integration
        const { Linking } = require('react-native');
        const url = `sms:${phoneNumber}?body=${encodeURIComponent(message)}`;
        
        const canOpen = await Linking.canOpenURL(url);
        if (canOpen) {
          await Linking.openURL(url);
          return true;
        }
      }
      
      return false;
    } catch (error) {
      console.error('SMS invite failed:', error);
      return false;
    }
  }

  async sendEmailInvite(email, message) {
    try {
      const { Linking } = require('react-native');
      const subject = 'Join me on NodeLink Chat!';
      const url = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
      
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Email invite failed:', error);
      return false;
    }
  }

  async cacheContacts(contacts) {
    try {
      const cacheData = {
        timestamp: Date.now(),
        contacts: contacts.map(contact => ({
          id: contact.id,
          name: contact.name,
          phoneNumbers: contact.phoneNumbers,
          emails: contact.emails,
        }))
      };
      
      await AsyncStorage.setItem('cached_contacts', JSON.stringify(cacheData));
    } catch (error) {
      console.error('Failed to cache contacts:', error);
    }
  }

  async getCachedContacts() {
    try {
      const cached = await AsyncStorage.getItem('cached_contacts');
      if (!cached) return null;
      
      const data = JSON.parse(cached);
      const ageInHours = (Date.now() - data.timestamp) / (1000 * 60 * 60);
      
      // Cache is valid for 24 hours
      if (ageInHours < 24) {
        return data.contacts;
      }
      
      return null;
    } catch (error) {
      console.error('Failed to get cached contacts:', error);
      return null;
    }
  }

  async openSettings() {
    try {
      const { Linking } = require('react-native');
      
      if (Platform.OS === 'ios') {
        await Linking.openURL('app-settings:');
      } else {
        await Linking.openURL('app-settings:');
      }
    } catch (error) {
      console.error('Failed to open settings:', error);
    }
  }

  async syncContactsWithServer(contacts, apiEndpoint) {
    try {
      // Hash contact information for privacy
      const hashedContacts = contacts.map(contact => ({
        id: contact.id,
        nameHash: this.hashString(contact.name || ''),
        phoneHashes: contact.phoneNumbers?.map(phone => 
          this.hashString(this.normalizePhoneNumber(phone.number))
        ) || [],
        emailHashes: contact.emails?.map(email => 
          this.hashString(email.email.toLowerCase())
        ) || [],
      }));

      // Send to server for friend matching
      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ contacts: hashedContacts }),
      });

      if (response.ok) {
        const result = await response.json();
        return result.suggestions || [];
      }
      
      return [];
    } catch (error) {
      console.error('Contact sync with server failed:', error);
      return [];
    }
  }

  hashString(str) {
    // Simple hash function for contact privacy
    let hash = 0;
    if (str.length === 0) return hash;
    
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    
    return hash.toString();
  }
}

// Create singleton instance
const contactsManager = new ContactsManager();

export default contactsManager;

// Export individual methods for convenience
export const {
  requestPermission,
  getContacts,
  searchContacts,
  findFriendSuggestions,
  inviteContact,
  getCachedContacts,
  syncContactsWithServer,
} = contactsManager;