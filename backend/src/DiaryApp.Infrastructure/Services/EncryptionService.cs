using DiaryApp.Application.Common.Interfaces;
using Microsoft.Extensions.Configuration;
using System.Security.Cryptography;
using System.Text;

namespace DiaryApp.Infrastructure.Services;

public class EncryptionService : IEncryptionService
{
    private readonly string _pepper;

    public EncryptionService(IConfiguration config)
    {
        _pepper = config["Encryption:Pepper"]
            ?? throw new InvalidOperationException("Encryption pepper not configured.");
    }

    public string GenerateSalt()
        => Convert.ToBase64String(RandomNumberGenerator.GetBytes(32));

    public string Encrypt(string plainText, string userSalt)
    {
        var key = DeriveKey(userSalt);
        var plainBytes = Encoding.UTF8.GetBytes(plainText);
        var nonce = RandomNumberGenerator.GetBytes(12);
        var cipherBytes = new byte[plainBytes.Length];
        var tag = new byte[16];

        using var aes = new AesGcm(key, 16);
        aes.Encrypt(nonce, plainBytes, cipherBytes, tag);

        // Format: base64(nonce + ciphertext + tag)
        var combined = new byte[nonce.Length + cipherBytes.Length + tag.Length];
        Buffer.BlockCopy(nonce, 0, combined, 0, nonce.Length);
        Buffer.BlockCopy(cipherBytes, 0, combined, nonce.Length, cipherBytes.Length);
        Buffer.BlockCopy(tag, 0, combined, nonce.Length + cipherBytes.Length, tag.Length);

        return Convert.ToBase64String(combined);
    }

    public string Decrypt(string cipherText, string userSalt)
    {
        var combined = Convert.FromBase64String(cipherText);
        var nonce = combined[..12];
        var tag = combined[^16..];
        var cipherBytes = combined[12..^16];
        var plainBytes = new byte[cipherBytes.Length];

        var key = DeriveKey(userSalt);
        using var aes = new AesGcm(key, 16);
        aes.Decrypt(nonce, cipherBytes, tag, plainBytes);

        return Encoding.UTF8.GetString(plainBytes);
    }

    private byte[] DeriveKey(string userSalt)
    {
        var saltBytes = Encoding.UTF8.GetBytes(userSalt + _pepper);
        return Rfc2898DeriveBytes.Pbkdf2(
            _pepper, saltBytes,
            iterations: 100_000,
            hashAlgorithm: HashAlgorithmName.SHA256,
            outputLength: 32);
    }
}