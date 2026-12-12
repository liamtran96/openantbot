//! Ids, runtime events, assignment and wire types shared by every crate. No I/O.

mod event;
mod ids;
mod message;

pub use event::{ErrorCode, Event, EventKind, Outcome, StreamKind};
pub use ids::{BotId, ItemId, MessageId, ThreadId, TurnId};
pub use message::{Message, Role};
