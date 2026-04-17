import 'package:flutter/material.dart';
import 'dart:io';

/// iOS Dynamic Type scale with Arabic support
class AppTypography {
  AppTypography._();

  // Font weights
  static const FontWeight light = FontWeight.w300;
  static const FontWeight regular = FontWeight.w400;
  static const FontWeight medium = FontWeight.w500;
  static const FontWeight semiBold = FontWeight.w600;
  static const FontWeight bold = FontWeight.w700;
  static const FontWeight extraBold = FontWeight.w800;

  // iOS-aligned font sizes
  static const double largeTitle = 34.0;
  static const double title1 = 28.0;
  static const double title2 = 22.0;
  static const double title3 = 20.0;
  static const double headline = 17.0;
  static const double body = 17.0;
  static const double callout = 16.0;
  static const double subheadline = 15.0;
  static const double footnote = 13.0;
  static const double caption1 = 12.0;
  static const double caption2 = 11.0;

  // Line heights (iOS standard)
  static const double largeLineHeight = 1.3;
  static const double normalLineHeight = 1.4;
  static const double compactLineHeight = 1.2;

  // Letter spacing
  static const double tightSpacing = -0.5;
  static const double normalSpacing = 0.0;
  static const double wideSpacing = 0.5;

  // Text styles helpers

  static TextStyle largeTitleStyle({
    Color? color,
    FontWeight? weight,
  }) {
    return TextStyle(
      fontSize: Platform.isIOS ? largeTitle : 32.0,
      fontWeight: weight ?? bold,
      color: color,
      height: largeLineHeight,
      letterSpacing: tightSpacing,
    );
  }

  static TextStyle title1Style({
    Color? color,
    FontWeight? weight,
  }) {
    return TextStyle(
      fontSize: Platform.isIOS ? title1 : 26.0,
      fontWeight: weight ?? bold,
      color: color,
      height: largeLineHeight,
      letterSpacing: tightSpacing,
    );
  }

  static TextStyle title2Style({
    Color? color,
    FontWeight? weight,
  }) {
    return TextStyle(
      fontSize: Platform.isIOS ? title2 : 24.0,
      fontWeight: weight ?? bold,
      color: color,
      height: normalLineHeight,
    );
  }

  static TextStyle title3Style({
    Color? color,
    FontWeight? weight,
  }) {
    return TextStyle(
      fontSize: Platform.isIOS ? title3 : 22.0,
      fontWeight: weight ?? semiBold,
      color: color,
      height: normalLineHeight,
    );
  }

  static TextStyle headlineStyle({
    Color? color,
    FontWeight? weight,
  }) {
    return TextStyle(
      fontSize: Platform.isIOS ? headline : 18.0,
      fontWeight: weight ?? semiBold,
      color: color,
      height: normalLineHeight,
    );
  }

  static TextStyle bodyStyle({
    Color? color,
    FontWeight? weight,
  }) {
    return TextStyle(
      fontSize: Platform.isIOS ? body : 16.0,
      fontWeight: weight ?? regular,
      color: color,
      height: normalLineHeight,
    );
  }

  static TextStyle calloutStyle({
    Color? color,
    FontWeight? weight,
  }) {
    return TextStyle(
      fontSize: Platform.isIOS ? callout : 15.0,
      fontWeight: weight ?? regular,
      color: color,
      height: normalLineHeight,
    );
  }

  static TextStyle subheadlineStyle({
    Color? color,
    FontWeight? weight,
  }) {
    return TextStyle(
      fontSize: Platform.isIOS ? subheadline : 14.0,
      fontWeight: weight ?? regular,
      color: color,
      height: normalLineHeight,
    );
  }

  static TextStyle footnoteStyle({
    Color? color,
    FontWeight? weight,
  }) {
    return TextStyle(
      fontSize: Platform.isIOS ? footnote : 13.0,
      fontWeight: weight ?? regular,
      color: color,
      height: compactLineHeight,
    );
  }

  static TextStyle caption1Style({
    Color? color,
    FontWeight? weight,
  }) {
    return TextStyle(
      fontSize: Platform.isIOS ? caption1 : 12.0,
      fontWeight: weight ?? regular,
      color: color,
      height: compactLineHeight,
    );
  }

  static TextStyle caption2Style({
    Color? color,
    FontWeight? weight,
  }) {
    return TextStyle(
      fontSize: Platform.isIOS ? caption2 : 11.0,
      fontWeight: weight ?? regular,
      color: color,
      height: compactLineHeight,
    );
  }

  // Context-aware helpers

  static TextStyle getLargeTitle(BuildContext context, {FontWeight? weight}) {
    return largeTitleStyle(
      color: Theme.of(context).textTheme.titleLarge?.color,
      weight: weight,
    );
  }

  static TextStyle getTitle1(BuildContext context, {FontWeight? weight}) {
    return title1Style(
      color: Theme.of(context).textTheme.titleLarge?.color,
      weight: weight,
    );
  }

  static TextStyle getTitle2(BuildContext context, {FontWeight? weight}) {
    return title2Style(
      color: Theme.of(context).textTheme.titleMedium?.color,
      weight: weight,
    );
  }

  static TextStyle getTitle3(BuildContext context, {FontWeight? weight}) {
    return title3Style(
      color: Theme.of(context).textTheme.titleMedium?.color,
      weight: weight,
    );
  }

  static TextStyle getBody(BuildContext context, {FontWeight? weight}) {
    return bodyStyle(
      color: Theme.of(context).textTheme.bodyLarge?.color,
      weight: weight,
    );
  }

  static TextStyle getCaption(BuildContext context, {FontWeight? weight}) {
    return caption1Style(
      color: Theme.of(context).textTheme.bodySmall?.color,
      weight: weight,
    );
  }
}
