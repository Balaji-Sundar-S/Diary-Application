namespace DiaryApp.Domain.Entities;

public enum AttachmentType { Image, Audio, Document }

public class Attachment
{
    public Guid Id { get; private set; }
    public Guid EntryId { get; private set; }
    public AttachmentType Type { get; private set; }
    public string StorageUrl { get; private set; } = string.Empty;
    public string FileName { get; private set; } = string.Empty;
    public long FileSizeBytes { get; private set; }
    public DateTime CreatedAt { get; private set; }

    public DiaryEntry? DiaryEntry { get; private set; }

    private Attachment() { }

    public static Attachment Create(
        Guid entryId, AttachmentType type,
        string storageUrl, string fileName, long fileSizeBytes)
    {
        return new Attachment
        {
            Id = Guid.NewGuid(),
            EntryId = entryId,
            Type = type,
            StorageUrl = storageUrl,
            FileName = fileName,
            FileSizeBytes = fileSizeBytes,
            CreatedAt = DateTime.UtcNow
        };
    }
}