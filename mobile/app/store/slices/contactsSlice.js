/**
 * Contacts Slice
 * Manages contacts and friend suggestions state
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import contactsManager from '../../utils/contacts-manager';
import hapticFeedback from '../../utils/haptic-feedback';

// Async thunks for contacts
export const fetchContacts = createAsyncThunk(
  'contacts/fetchContacts',
  async (_, { rejectWithValue }) => {
    try {
      const contacts = await contactsManager.getContacts();
      return contacts;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const searchContacts = createAsyncThunk(
  'contacts/searchContacts',
  async (query, { rejectWithValue }) => {
    try {
      const results = await contactsManager.searchContacts(query);
      return { query, results };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchFriendSuggestions = createAsyncThunk(
  'contacts/fetchFriendSuggestions',
  async (registeredUsers, { rejectWithValue }) => {
    try {
      const suggestions = await contactsManager.findFriendSuggestions(registeredUsers);
      return suggestions;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const inviteContact = createAsyncThunk(
  'contacts/inviteContact',
  async ({ contact, message }, { rejectWithValue }) => {
    try {
      const success = await contactsManager.inviteContact(contact, message);
      if (success) {
        await hapticFeedback.success();
      }
      return { contactId: contact.id, success };
    } catch (error) {
      await hapticFeedback.error();
      return rejectWithValue(error.message);
    }
  }
);

export const syncContactsWithServer = createAsyncThunk(
  'contacts/syncWithServer',
  async (apiEndpoint, { getState, rejectWithValue }) => {
    try {
      const { contacts } = getState();
      const suggestions = await contactsManager.syncContactsWithServer(
        contacts.contacts,
        apiEndpoint
      );
      return suggestions;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  contacts: [],
  friendSuggestions: [],
  searchResults: [],
  searchQuery: '',
  isLoading: false,
  isSearching: false,
  isSyncing: false,
  error: null,
  permissionGranted: false,
  lastSyncTime: null,
  invitedContacts: new Set(),
  blockedContacts: new Set(),
  favoriteContacts: new Set(),
  filters: {
    showFavoritesOnly: false,
    showWithPhoneOnly: false,
    showWithEmailOnly: false,
  },
  sort: {
    by: 'name', // 'name', 'recent', 'frequency'
    order: 'asc', // 'asc', 'desc'
  },
};

const contactsSlice = createSlice({
  name: 'contacts',
  initialState,
  reducers: {
    setPermissionGranted: (state, action) => {
      state.permissionGranted = action.payload;
    },
    
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    
    clearSearchResults: (state) => {
      state.searchResults = [];
      state.searchQuery = '';
    },
    
    addToFavorites: (state, action) => {
      state.favoriteContacts.add(action.payload);
    },
    
    removeFromFavorites: (state, action) => {
      state.favoriteContacts.delete(action.payload);
    },
    
    addToBlocked: (state, action) => {
      state.blockedContacts.add(action.payload);
    },
    
    removeFromBlocked: (state, action) => {
      state.blockedContacts.delete(action.payload);
    },
    
    markAsInvited: (state, action) => {
      state.invitedContacts.add(action.payload);
    },
    
    updateFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    
    updateSort: (state, action) => {
      state.sort = { ...state.sort, ...action.payload };
    },
    
    updateContact: (state, action) => {
      const { contactId, updates } = action.payload;
      const index = state.contacts.findIndex(c => c.id === contactId);
      
      if (index !== -1) {
        state.contacts[index] = { ...state.contacts[index], ...updates };
      }
    },
    
    removeContact: (state, action) => {
      const contactId = action.payload;
      state.contacts = state.contacts.filter(c => c.id !== contactId);
      state.favoriteContacts.delete(contactId);
      state.blockedContacts.delete(contactId);
      state.invitedContacts.delete(contactId);
    },
    
    removeFriendSuggestion: (state, action) => {
      const suggestionId = action.payload;
      state.friendSuggestions = state.friendSuggestions.filter(
        s => s.contactId !== suggestionId && s.userId !== suggestionId
      );
    },
    
    clearError: (state) => {
      state.error = null;
    },
    
    resetContacts: (state) => {
      return { ...initialState };
    },
    
    setLastSyncTime: (state, action) => {
      state.lastSyncTime = action.payload;
    },
  },
  
  extraReducers: (builder) => {
    builder
      // Fetch contacts
      .addCase(fetchContacts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchContacts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.contacts = action.payload;
        state.permissionGranted = true;
      })
      .addCase(fetchContacts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.permissionGranted = false;
      })
      
      // Search contacts
      .addCase(searchContacts.pending, (state) => {
        state.isSearching = true;
      })
      .addCase(searchContacts.fulfilled, (state, action) => {
        state.isSearching = false;
        state.searchResults = action.payload.results;
        state.searchQuery = action.payload.query;
      })
      .addCase(searchContacts.rejected, (state, action) => {
        state.isSearching = false;
        state.error = action.payload;
      })
      
      // Fetch friend suggestions
      .addCase(fetchFriendSuggestions.fulfilled, (state, action) => {
        state.friendSuggestions = action.payload;
      })
      .addCase(fetchFriendSuggestions.rejected, (state, action) => {
        state.error = action.payload;
      })
      
      // Invite contact
      .addCase(inviteContact.fulfilled, (state, action) => {
        const { contactId, success } = action.payload;
        if (success) {
          state.invitedContacts.add(contactId);
        }
      })
      .addCase(inviteContact.rejected, (state, action) => {
        state.error = action.payload;
      })
      
      // Sync with server
      .addCase(syncContactsWithServer.pending, (state) => {
        state.isSyncing = true;
      })
      .addCase(syncContactsWithServer.fulfilled, (state, action) => {
        state.isSyncing = false;
        state.friendSuggestions = action.payload;
        state.lastSyncTime = Date.now();
      })
      .addCase(syncContactsWithServer.rejected, (state, action) => {
        state.isSyncing = false;
        state.error = action.payload;
      });
  },
});

export const {
  setPermissionGranted,
  setSearchQuery,
  clearSearchResults,
  addToFavorites,
  removeFromFavorites,
  addToBlocked,
  removeFromBlocked,
  markAsInvited,
  updateFilters,
  updateSort,
  updateContact,
  removeContact,
  removeFriendSuggestion,
  clearError,
  resetContacts,
  setLastSyncTime,
} = contactsSlice.actions;

// Selectors
export const selectContacts = (state) => state.contacts.contacts;
export const selectFriendSuggestions = (state) => state.contacts.friendSuggestions;
export const selectSearchResults = (state) => state.contacts.searchResults;
export const selectSearchQuery = (state) => state.contacts.searchQuery;
export const selectContactsLoading = (state) => state.contacts.isLoading;
export const selectContactsSearching = (state) => state.contacts.isSearching;
export const selectContactsSyncing = (state) => state.contacts.isSyncing;
export const selectContactsError = (state) => state.contacts.error;
export const selectPermissionGranted = (state) => state.contacts.permissionGranted;
export const selectLastSyncTime = (state) => state.contacts.lastSyncTime;
export const selectInvitedContacts = (state) => state.contacts.invitedContacts;
export const selectBlockedContacts = (state) => state.contacts.blockedContacts;
export const selectFavoriteContacts = (state) => state.contacts.favoriteContacts;
export const selectContactsFilters = (state) => state.contacts.filters;
export const selectContactsSort = (state) => state.contacts.sort;

// Computed selectors
export const selectFilteredContacts = (state) => {
  const { contacts, filters, sort, favoriteContacts, blockedContacts } = state.contacts;
  
  let filtered = contacts.filter(contact => {
    // Filter out blocked contacts
    if (blockedContacts.has(contact.id)) return false;
    
    // Apply filters
    if (filters.showFavoritesOnly && !favoriteContacts.has(contact.id)) return false;
    if (filters.showWithPhoneOnly && (!contact.phoneNumbers || contact.phoneNumbers.length === 0)) return false;
    if (filters.showWithEmailOnly && (!contact.emails || contact.emails.length === 0)) return false;
    
    return true;
  });
  
  // Apply sorting
  filtered.sort((a, b) => {
    let comparison = 0;
    
    switch (sort.by) {
      case 'name':
        comparison = (a.name || '').localeCompare(b.name || '');
        break;
      case 'recent':
        comparison = (b.lastContactTime || 0) - (a.lastContactTime || 0);
        break;
      case 'frequency':
        comparison = (b.contactFrequency || 0) - (a.contactFrequency || 0);
        break;
      default:
        comparison = (a.name || '').localeCompare(b.name || '');
    }
    
    return sort.order === 'desc' ? -comparison : comparison;
  });
  
  return filtered;
};

export default contactsSlice.reducer;