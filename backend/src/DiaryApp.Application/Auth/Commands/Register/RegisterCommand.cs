using MediatR;

namespace DiaryApp.Application.Auth.Commands.Register;

public record RegisterCommand(
    string Email,
    string Password,
    string FullName
) : IRequest<RegisterResult>;

public record RegisterResult(Guid UserId, string Email);