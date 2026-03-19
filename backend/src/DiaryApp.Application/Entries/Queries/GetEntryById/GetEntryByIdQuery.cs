using MediatR;

namespace DiaryApp.Application.Entries.Queries.GetEntryById;

public record GetEntryByIdQuery(Guid EntryId) : IRequest<EntryDetailDto>;

public record EntryDetailDto(
    Guid Id,
    string Title,
    string Content,       // decrypted
    string? Mood,
    DateOnly EntryDate,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    List<EntryTagDto> Tags,
    List<AttachmentDto> Attachments
);

public record EntryTagDto(Guid Id, string Name, string ColorHex);
public record AttachmentDto(Guid Id, string Type, string StorageUrl, string FileName, long FileSizeBytes);