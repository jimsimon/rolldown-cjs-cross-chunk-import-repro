var sharedValue = ((value) => {
  value.EventMatch = "event_match";
  value.ContainsDisplayName = "contains_display_name";
  return value;
})(sharedValue || {});

export { sharedValue as SharedEnum };
