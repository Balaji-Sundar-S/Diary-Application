namespace DiaryApp.Application.Common.Interfaces;

public interface IEncryptionService
{
    string Encrypt(string plainText, string userSalt);
    string Decrypt(string cipherText, string userSalt);
    string GenerateSalt();
}