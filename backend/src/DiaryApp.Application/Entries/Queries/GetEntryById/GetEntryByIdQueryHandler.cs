using DiaryApp.Application.Common.Interfaces;
using DiaryApp.Domain.Exceptions;
using DiaryApp.Domain.Interfaces;
using MediatR;

namespace DiaryApp.Application.Entries.Queries.GetEntryById;

public class GetEntryByIdQueryHandler : IRequestHandler<GetEntryByIdQuery, EntryDetailDto>
{
    private readonly IEntryRepository _entryRepository;
    private readonly IUserRepository _userRepository;
    private readonly IEncryptionService _encryptionService;
    private readonly ICurrentUserService _currentUser;

    public GetEntryByIdQueryHandler(
        IEntryRepository entryRepository,
        IUserRepository userRepository,
        IEncryptionService encryptionService,
        ICurrentUserService currentUser)
    {
        _entryRepository = entryRepository;
        _userRepository = userRepository;
        _encryptionService = encryptionService;
        _currentUser = currentUser;
    }

    public async Task<EntryDetailDto> Handle(GetEntryByIdQuery request, CancellationToken ct)
    {
        var entry = await _entryRepository.GetByIdWithTagsAsync(request.EntryId, _currentUser.UserId, ct)
            ?? throw new NotFoundException("DiaryEntry", request.EntryId);

        var user = await _userRepository.GetByIdAsync(_currentUser.UserId, ct)
            ?? throw new NotFoundException("User", _currentUser.UserId);

        // Decrypt content only on direct fetch — never in list views
        var decryptedContent = _encryptionService.Decrypt(entry.ContentEncrypted, user.EncryptionKeySalt);

        return new EntryDetailDto(
            entry.Id, entry.Title, decryptedContent, entry.Mood,
            entry.EntryDate, entry.CreatedAt, entry.UpdatedAt,
            entry.Tags.Select(t => new EntryTagDto(t.Id, t.Name, t.ColorHex)).ToList(),
            entry.Attachments.Select(a => new AttachmentDto(
                a.Id, a.Type.ToString(), a.StorageUrl, a.FileName, a.FileSizeBytes)).ToList()
        );
    }
}