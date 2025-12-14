import { Platform } from 'react-native';
import { SecureStoreCompat, LocalAuthenticationCompat } from './compat/platform-compat';
import { AppError, errorCodes } from '../utils/error-handler';
import log from './logger';

interface SecureStorageOptions {
  requireAuthentication?: boolean;
  customPrompt?: string;
}

class SecureStorage {
  private async authenticateUser(customPrompt?: string): Promise<boolean> {
    if (Platform.OS === 'web') {
      return true; // No biometric auth on web
    }

    try {
      const compatible = await LocalAuthenticationCompat.hasHardwareAsync();
      if (!compatible) {
        return true;
      }

      const enrolled = await LocalAuthenticationCompat.isEnrolledAsync();
      if (!enrolled) {
        return true;
      }

      const result = await LocalAuthenticationCompat.authenticateAsync({
        promptMessage: customPrompt || 'Please authenticate to continue',
        fallbackLabel: 'Use passcode',
        cancelLabel: 'Cancel',
        disableDeviceFallback: false,
      });

      return result.success;
    } catch (error) {
      log.warn('Biometric authentication failed:', error);
      return true; // Fall back to regular storage on error
    }
  }

  async setItem(
    key: string,
    value: string,
    options: SecureStorageOptions = {}
  ): Promise<void> {
    try {
      if (options.requireAuthentication) {
        const authenticated = await this.authenticateUser(options.customPrompt);
        if (!authenticated) {
          throw new AppError(
            'Authentication required',
            errorCodes.AUTH_ERROR,
            401
          );
        }
      }

      await SecureStoreCompat.setItemAsync(key, value);
    } catch (error) {
      throw new AppError(
        'Failed to save secure data',
        errorCodes.UNKNOWN_ERROR,
        500,
        error
      );
    }
  }

  async getItem(
    key: string,
    options: SecureStorageOptions = {}
  ): Promise<string | null> {
    try {
      if (options.requireAuthentication) {
        const authenticated = await this.authenticateUser(options.customPrompt);
        if (!authenticated) {
          throw new AppError(
            'Authentication required',
            errorCodes.AUTH_ERROR,
            401
          );
        }
      }

      return await SecureStoreCompat.getItemAsync(key);
    } catch (error) {
      throw new AppError(
        'Failed to retrieve secure data',
        errorCodes.UNKNOWN_ERROR,
        500,
        error
      );
    }
  }

  async removeItem(key: string): Promise<void> {
    try {
      await SecureStoreCompat.deleteItemAsync(key);
    } catch (error) {
      throw new AppError(
        'Failed to remove secure data',
        errorCodes.UNKNOWN_ERROR,
        500,
        error
      );
    }
  }
}

export const secureStorage = new SecureStorage();