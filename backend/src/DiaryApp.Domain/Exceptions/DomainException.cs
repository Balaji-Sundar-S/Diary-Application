namespace DiaryApp.Domain.Exceptions;

public class DomainException : Exception
{
    public DomainException(string message) : base(message) { }
}

public class NotFoundException : DomainException
{
    public NotFoundException(string entity, Guid id)
        : base($"{entity} with id '{id}' was not found.") { }
}

public class UnauthorizedException : DomainException
{
    public UnauthorizedException() : base("You are not authorized to perform this action.") { }
}

public class ConflictException : DomainException
{
    public ConflictException(string message) : base(message) { }
}