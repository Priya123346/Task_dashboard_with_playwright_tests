# Standard library imports for type hint support.
from typing import Optional

# Third-party imports for request/response validation models.
from pydantic import BaseModel, EmailStr, Field


class UserCreate(BaseModel):
    """Payload schema for creating a new user."""

    name: str = Field(min_length=1, max_length=100)
    email: EmailStr


class UserRead(BaseModel):
    """Response schema representing a user record."""

    id: int
    name: str
    email: EmailStr


class TaskCreate(BaseModel):
    """Payload schema for creating a new task."""

    title: str = Field(min_length=1, max_length=200)
    description: Optional[str] = None
    status: str = Field(default="pending", min_length=1, max_length=50)
    user_id: Optional[int] = None


class TaskUpdate(BaseModel):
    """Payload schema for partial task updates."""

    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    description: Optional[str] = None
    status: Optional[str] = Field(default=None, min_length=1, max_length=50)
    user_id: Optional[int] = None


class TaskRead(BaseModel):
    """Response schema representing a task record."""

    id: int
    title: str
    description: Optional[str]
    status: str
    user_id: Optional[int]
